'use client';

export async function exportMagazinePdf(elementId: string, filename: string = 'lcb-magazine.pdf') {
  const { default: html2canvas } = await import('html2canvas');
  const { default: jsPDF } = await import('jspdf');

  const element = document.getElementById(elementId);
  if (!element) throw new Error('Export element not found');

  const pages = element.querySelectorAll<HTMLElement>('[data-magazine-page]');
  if (pages.length === 0) throw new Error('No pages found');

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const A4_WIDTH_MM = 210;
  const A4_HEIGHT_MM = 297;

  for (let i = 0; i < pages.length; i++) {
    const page = pages[i];

    const canvas = await html2canvas(page, {
      scale: 2,
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#ffffff',
      width: page.offsetWidth,
      height: page.offsetHeight,
      logging: false,
    });

    const imgData = canvas.toDataURL('image/jpeg', 0.95);
    const imgWidth = A4_WIDTH_MM;
    const imgHeight = (canvas.height * A4_WIDTH_MM) / canvas.width;

    if (i > 0) pdf.addPage();
    pdf.addImage(imgData, 'JPEG', 0, 0, imgWidth, Math.min(imgHeight, A4_HEIGHT_MM));
  }

  pdf.save(filename);
}

export async function exportPageAsImage(pageElement: HTMLElement, filename: string = 'page.png') {
  const { default: html2canvas } = await import('html2canvas');

  const canvas = await html2canvas(pageElement, {
    scale: 3,
    useCORS: true,
    allowTaint: true,
    backgroundColor: '#ffffff',
    logging: false,
  });

  const link = document.createElement('a');
  link.download = filename;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
