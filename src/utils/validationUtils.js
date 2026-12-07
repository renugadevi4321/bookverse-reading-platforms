export function validateBookInput(form) {
  const errors = {};
  if (!form.title?.trim()) errors.title = 'Book title is required.';
  if (!form.author?.trim()) errors.author = 'Author name is required.';
  if (!form.genre?.trim()) errors.genre = 'Genre is required.';
  const pages = Number(form.pageCount);
  if (Number.isNaN(pages) || pages <= 0) {
    errors.pageCount = 'Page count must be greater than 0.';
  }
  const current = Number(form.currentPage || 0);
  if (Number.isNaN(current) || current < 0) {
    errors.currentPage = 'Current page cannot be negative.';
  } else if (!errors.pageCount && current > pages) {
    errors.currentPage = `Current page cannot exceed ${pages}.`;
  }
  return errors;
}

export function validateSessionInput(form, maxPages = null) {
  const errors = {};
  if (!form.bookId) errors.bookId = 'Please select a book.';
  if (!form.date) errors.date = 'Reading date is required.';
  const duration = Number(form.duration);
  if (Number.isNaN(duration) || duration <= 0) {
    errors.duration = 'Duration must be greater than 0 minutes.';
  }
  const startP = Number(form.startingPage || 0);
  const endP = Number(form.endingPage || 0);
  if (startP < 0 || endP < 0) {
    errors.endingPage = 'Page numbers cannot be negative.';
  } else if (endP < startP) {
    errors.endingPage = 'Ending page cannot be less than starting page.';
  } else if (maxPages && endP > maxPages) {
    errors.endingPage = `Ending page cannot exceed total book pages (${maxPages}).`;
  }
  return errors;
}

export function validateGoalInput(form) {
  const errors = {};
  if (!form.title?.trim()) errors.title = 'Goal name is required.';
  const target = Number(form.target);
  if (Number.isNaN(target) || target <= 0) {
    errors.target = 'Target value must be greater than 0.';
  }
  if (!form.startDate) errors.startDate = 'Start date is required.';
  if (!form.endDate) errors.endDate = 'End date is required.';
  if (form.startDate && form.endDate && form.endDate < form.startDate) {
    errors.endDate = 'End date cannot be earlier than start date.';
  }
  return errors;
}
