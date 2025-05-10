/**
 * Export data to CSV
 * @param data Array of objects to export
 * @param filename Filename for the downloaded file
 */
export const exportToCSV = <T extends Record<string, any>>(data: T[], filename: string): void => {
  if (data.length === 0) {
    console.error('No data to export');
    return;
  }
  
  try {
    // Get headers from the first object
    const headers = Object.keys(data[0]);
    
    // Create CSV content
    let csvContent = headers.join(',') + '\n';
    
    // Add data rows
    data.forEach(item => {
      const row = headers.map(header => {
        const value = item[header];
        // Handle special characters and wrap in quotes if necessary
        const formattedValue = value === null || value === undefined ? '' : String(value);
        return `"${formattedValue.replace(/"/g, '""')}"`;
      }).join(',');
      csvContent += row + '\n';
    });
    
    // Create and download the file
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } catch (error) {
    console.error('Error exporting to CSV:', error);
  }
};

/**
 * Export data to Excel via API
 * @param url API endpoint for Excel export
 */
export const exportToExcel = (url: string): void => {
  try {
    window.location.href = url;
  } catch (error) {
    console.error('Error exporting to Excel:', error);
  }
};
