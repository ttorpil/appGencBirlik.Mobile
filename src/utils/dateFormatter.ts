export const formatDate = (dateString: string | null | undefined): string => {
  if (!dateString) {
    return 'Tarih belirtilmemiş';
  }

  try {
    // Try to parse the date string
    // Handle ISO 8601 format and other common formats
    let dateObj = new Date(dateString);

    // Check if date is valid
    if (isNaN(dateObj.getTime())) {
      // Try to parse if format is different (e.g., DD/MM/YYYY or DD-MM-YYYY)
      const parts = dateString.split(/[\/-]/);
      if (parts.length === 3) {
        const [day, month, year] = parts.map(p => p.trim());
        // Try different interpretations
        let newDate = new Date(
          parseInt(year),
          parseInt(month) - 1,
          parseInt(day),
        );

        if (!isNaN(newDate.getTime())) {
          return newDate.toLocaleDateString('tr-TR', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          });
        }

        // Try day-month-year swap
        newDate = new Date(parseInt(day), parseInt(month) - 1, parseInt(year));
        if (!isNaN(newDate.getTime())) {
          return newDate.toLocaleDateString('tr-TR', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          });
        }
      }

      // Try to extract date from string with dots (Turkish format: 16.05.2026)
      const dotsMatch = dateString.match(/(\d{1,2})\.(\d{1,2})\.(\d{4})/);
      if (dotsMatch) {
        const [, day, month, year] = dotsMatch;
        const newDate = new Date(
          parseInt(year),
          parseInt(month) - 1,
          parseInt(day),
        );
        if (!isNaN(newDate.getTime())) {
          return newDate.toLocaleDateString('tr-TR', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          });
        }
      }

      // Just return the original string if it looks like a date
      if (dateString.match(/\d/)) {
        return dateString;
      }

      return 'Geçersiz tarih';
    }

    return dateObj.toLocaleDateString('tr-TR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch (error) {
    console.error('Date formatting error:', error, 'for date:', dateString);
    // Return the original string as a last resort
    return dateString || 'Tarih gösterilemiyor';
  }
};
