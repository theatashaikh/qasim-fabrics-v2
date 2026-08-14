const APP_NAME = 'Qasim Fabrics Billing System';
const BACKUP_VERSION = 1;

const exportButton = document.getElementById('exportDataBtn');
const importButton = document.getElementById('importDataBtn');
const importInput = document.getElementById('importDataInput');

function collectLocalStorageSnapshot() {
	const snapshot = {};

	for (let index = 0; index < localStorage.length; index += 1) {
		const key = localStorage.key(index);
		if (key !== null) {
			snapshot[key] = localStorage.getItem(key);
		}
	}

	return snapshot;
}

function createBackupPayload() {
	return {
		appName: APP_NAME,
		version: BACKUP_VERSION,
		exportedAt: new Date().toISOString(),
		storage: collectLocalStorageSnapshot(),
	};
}

function downloadTextFile(content, fileName, mimeType) {
	const blob = new Blob([content], { type: mimeType });
	const downloadUrl = URL.createObjectURL(blob);
	const link = document.createElement('a');

	link.href = downloadUrl;
	link.download = fileName;
	link.style.display = 'none';

	document.body.appendChild(link);
	link.click();
	link.remove();

	URL.revokeObjectURL(downloadUrl);
}

function exportLocalStorage() {
	const payload = createBackupPayload();
	const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
	const fileName = `qasim-fabrics-backup-${timestamp}.json`;

	downloadTextFile(JSON.stringify(payload, null, 2), fileName, 'application/json');
}

function normalizeImportedStorage(parsedData) {
	if (parsedData && typeof parsedData === 'object' && !Array.isArray(parsedData)) {
		if (parsedData.storage && typeof parsedData.storage === 'object' && !Array.isArray(parsedData.storage)) {
			return parsedData.storage;
		}

		return parsedData;
	}

	throw new Error('Backup file must contain a JSON object.');
}

function restoreStorageFromBackup(storageData) {
	function safeParse(raw) {
		if (raw === undefined || raw === null) return undefined;
		if (typeof raw !== 'string') return raw;
		try {
			return JSON.parse(raw);
		} catch (e) {
			return raw;
		}
	}

	function isObject(v) {
		return v && typeof v === 'object' && !Array.isArray(v);
	}

	function dedupeArray(existingArr, incomingArr) {
		if (!Array.isArray(existingArr)) existingArr = [];
		if (!Array.isArray(incomingArr)) incomingArr = [];

		const combined = existingArr.concat(incomingArr);

		const sample = combined.find(v => v !== undefined && v !== null);

		if (!sample) return [];

		if (typeof sample === 'object') {
			const preferProps = ['name', 'delivery_partner', 'gst', 'hsnCode', 'id'];
			const chosenProp = preferProps.find(p => combined.some(item => item && Object.prototype.hasOwnProperty.call(item, p)));

			const map = new Map();
			combined.forEach(item => {
				if (item === undefined || item === null) return;
				let key;
				if (chosenProp && item[chosenProp] !== undefined && item[chosenProp] !== null) {
					key = String(item[chosenProp]).toLowerCase();
				} else {
					key = JSON.stringify(item);
				}
				if (!map.has(key)) map.set(key, item);
			});

			return Array.from(map.values());
		}

		// primitives
		return Array.from(new Set(combined));
	}

	function mergeValues(existingRaw, incomingRaw) {
		const existing = safeParse(existingRaw);
		const incoming = safeParse(incomingRaw);

		if (existing === undefined) {
			return typeof incoming === 'string' ? incoming : JSON.stringify(incoming);
		}

		if (incoming === undefined) {
			return typeof existing === 'string' ? existing : JSON.stringify(existing);
		}

		// Both arrays -> merge + dedupe
		if (Array.isArray(existing) && Array.isArray(incoming)) {
			return JSON.stringify(dedupeArray(existing, incoming));
		}

		// If both are objects -> shallow merge but preserve existing values on conflict
		if (isObject(existing) && isObject(incoming)) {
			const merged = Object.assign({}, incoming, existing);
			return JSON.stringify(merged);
		}

		// If types differ or primitives, prefer existing (do not overwrite user's current data)
		return typeof existing === 'string' ? existing : JSON.stringify(existing);
	}

	Object.entries(storageData).forEach(([key, value]) => {
		if (value === undefined || value === null) {
			return;
		}

		const existingRaw = localStorage.getItem(key);
		const mergedRaw = mergeValues(existingRaw, value);
		if (mergedRaw !== undefined) {
			localStorage.setItem(key, mergedRaw);
		}
	});
}

async function importLocalStorage(event) {
	const selectedFile = event.target.files && event.target.files[0];

	if (!selectedFile) {
		return;
	}

	try {
		const fileText = await selectedFile.text();
		const parsedData = JSON.parse(fileText);
		const storageData = normalizeImportedStorage(parsedData);

		const shouldContinue = window.confirm('Import will merge backup data with current data and remove duplicates. Continue?');

		if (!shouldContinue) return;

		restoreStorageFromBackup(storageData);
		window.alert('Backup merged successfully. The page will now reload so the merged data is available everywhere.');
		window.location.reload();
	} catch (error) {
		window.alert(`Unable to import backup: ${error.message}`);
	} finally {
		event.target.value = '';
	}
}

if (exportButton) {
	exportButton.addEventListener('click', exportLocalStorage);
}

if (importButton && importInput) {
	importButton.addEventListener('click', () => importInput.click());
	importInput.addEventListener('change', importLocalStorage);
}
