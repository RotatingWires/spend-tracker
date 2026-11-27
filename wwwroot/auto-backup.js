// File > Automatic Backups...: the schedule, server folder, and number kept for automatic backup ZIPs, the same in every app.
import { $, api, formatDateTime } from './app.js';
import { closeMenus, createSingleSelect, setStatus } from './widgets.js';

const dialog = $('#autoBackupDialog');
const form = $('#autoBackupForm');
const statusLine = $('#autoBackupStatus');
const errorLine = $('#autoBackupError');
const buttons = ['#autoBackupRun', '#autoBackupCancel', '#autoBackupSave'].map(selector => $(selector));

const frequency = createSingleSelect($('#autoBackupFrequency'), { onChange: showFrequency });
frequency.setOptions([{ value: 'hourly', label: 'Every hour' }, { value: 'daily', label: 'Every day' }, { value: 'weekly', label: 'Every week' }]);
const day = createSingleSelect($('#autoBackupDay'));
day.setOptions(['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map((label, value) => ({ value, label })));
let busy = false;

function showFrequency(value) {
  $('#autoBackupDayLabel').hidden = $('#autoBackupDay').hidden = value !== 'weekly';
  $('#autoBackupTimeLabel').textContent = value === 'hourly' ? 'Time (only the minutes are used)' : 'Time';
}

function showState(state) {
  $('#autoBackupEnabled').checked = state.enabled;
  frequency.value = state.frequency;
  showFrequency(state.frequency);
  day.value = state.day;
  $('#autoBackupTime').value = state.time;
  $('#autoBackupFolder').value = state.folder;
  $('#autoBackupKeep').value = String(state.keep);
  $('#autoBackupTimeZone').textContent = state.timeZone ? ` (${state.timeZone})` : '';
  statusLine.textContent = [
    state.lastSuccessAt ? `Last backup: ${state.lastFile}, ${formatDateTime(state.lastSuccessAt)}.` : 'No automatic backup has been saved yet.',
    state.nextRunAt ? `Next backup: ${formatDateTime(state.nextRunAt)}.` : 'Automatic backups are off.'
  ].join(' ');
  errorLine.textContent = state.lastError ?? '';
}

function setBusy(value) {
  busy = value;
  for (const button of buttons) button.disabled = value;
}

function saveSettings() {
  return api('/auto-backup', {
    method: 'PUT',
    body: {
      enabled: $('#autoBackupEnabled').checked, frequency: frequency.value, day: Number(day.value), time: $('#autoBackupTime').value,
      folder: $('#autoBackupFolder').value, keep: Number($('#autoBackupKeep').value)
    }
  });
}

async function openAutoBackup() {
  closeMenus();
  try {
    showState(await api('/auto-backup'));
  } catch (error) {
    setStatus(`Could not open Automatic Backups: ${error.message}`);
    return;
  }
  dialog.showModal();
}

dialog.addEventListener('cancel', event => { if (busy) event.preventDefault(); });

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (busy || !form.reportValidity()) return;
  setBusy(true);
  errorLine.textContent = '';
  try {
    const state = await saveSettings();
    dialog.close();
    setStatus(state.enabled ? 'Automatic backups saved.' : 'Automatic backups are off.');
  } catch (error) {
    errorLine.textContent = error.message;
  } finally {
    setBusy(false);
  }
});

// Saves what the dialog shows first, so Back Up Now tests the folder you just typed.
$('#autoBackupRun').addEventListener('click', async () => {
  if (busy || !form.reportValidity()) return;
  setBusy(true);
  errorLine.textContent = '';
  statusLine.textContent = 'Saving a backup...';
  try {
    await saveSettings();
    showState(await api('/auto-backup/run', { method: 'POST' }));
  } catch (error) {
    statusLine.textContent = '';
    errorLine.textContent = error.message;
  } finally {
    setBusy(false);
  }
});

$('#autoBackupMenuItem').addEventListener('click', openAutoBackup);
