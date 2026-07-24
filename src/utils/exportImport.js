export function exportDataAsJson(dsaProblems, settings) {
  const exportPayload = {
    version: "1.0",
    exportedAt: new Date().toISOString(),
    dsaProblems,
    settings,
  };
  
  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(exportPayload, null, 2));
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute("href", dataStr);
  downloadAnchor.setAttribute("download", `devpulse_export_${new Date().toISOString().slice(0, 10)}.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

export function validateAndParseImportJson(jsonString) {
  try {
    const data = JSON.parse(jsonString);
    if (!data || typeof data !== 'object') {
      return { valid: false, error: 'Invalid JSON file format' };
    }
    
    if (!Array.isArray(data.dsaProblems)) {
      return { valid: false, error: 'Imported file must contain a "dsaProblems" array' };
    }

    // Validate problem objects
    for (const item of data.dsaProblems) {
      if (!item.name || !item.difficulty) {
        return { valid: false, error: 'Problem items must contain "name" and "difficulty" fields' };
      }
    }

    return { valid: true, data };
  } catch (err) {
    return { valid: false, error: `JSON Parse error: ${err.message}` };
  }
}
