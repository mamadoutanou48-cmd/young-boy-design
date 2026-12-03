import QRCode from 'qrcode';
import { jsPDF } from 'jspdf';

export async function generateQrDataUrl(url: string, size = 320): Promise<string> {
  return QRCode.toDataURL(url, {
    width: size,
    margin: 1,
    color: {
      dark: '#17140F',
      light: '#FFFCF6',
    },
    errorCorrectionLevel: 'M',
  });
}

export interface PdfQrCardInput {
  tableNumber: number;
  url: string;
}

export async function downloadQrCardsPdf(
  restaurantName: string,
  cards: PdfQrCardInput[],
  fileName = 'cartes-qr-tables.pdf'
): Promise<void> {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  // Mise en page A4 : 2 colonnes × 2 rangées (4 cartes par page)
  const pageWidth = 210;
  const marginX = 15;
  const marginY = 16;
  const gapX = 10;
  const gapY = 12;
  const cardW = (pageWidth - marginX * 2 - gapX) / 2; // 85 mm
  const cardH = 126;

  for (let i = 0; i < cards.length; i++) {
    if (i > 0 && i % 4 === 0) {
      doc.addPage();
    }
    const indexOnPage = i % 4;
    const col = indexOnPage % 2;
    const row = Math.floor(indexOnPage / 2);

    const x = marginX + col * (cardW + gapX);
    const y = marginY + row * (cardH + gapY);

    // Fond ivoire carte (#FFFCF6)
    doc.setFillColor(255, 252, 246);
    doc.setDrawColor(230, 220, 200);
    doc.setLineWidth(0.5);
    doc.roundedRect(x, y, cardW, cardH, 4, 4, 'FD');

    // Filet or discret en haut
    doc.setDrawColor(212, 175, 106);
    doc.setLineWidth(0.8);
    doc.line(x + 18, y + 12, x + cardW - 18, y + 12);

    // Nom du restaurant
    doc.setTextColor(23, 20, 15);
    doc.setFont('times', 'bold');
    doc.setFontSize(14);
    doc.text(restaurantName, x + cardW / 2, y + 21, { align: 'center', maxWidth: cardW - 16 });

    // Numéro de table
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(145, 110, 48);
    doc.text(`TABLE N° ${cards[i].tableNumber}`, x + cardW / 2, y + 31, { align: 'center' });

    // QR Code centré
    const qrDataUrl = await generateQrDataUrl(cards[i].url, 400);
    const qrSize = 54;
    const qrX = x + (cardW - qrSize) / 2;
    const qrY = y + 38;
    doc.setDrawColor(230, 220, 200);
    doc.setLineWidth(0.4);
    doc.roundedRect(qrX - 3, qrY - 3, qrSize + 6, qrSize + 6, 3, 3, 'S');
    doc.addImage(qrDataUrl, 'PNG', qrX, qrY, qrSize, qrSize);

    // Mention principale
    doc.setTextColor(23, 20, 15);
    doc.setFont('times', 'bold');
    doc.setFontSize(13);
    doc.text('Scannez pour commander', x + cardW / 2, y + 106, { align: 'center' });

    // Sous-mention
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(102, 93, 80);
    doc.text('Menu numérique sans application · Règlement à table', x + cardW / 2, y + 114, {
      align: 'center',
    });
  }

  doc.save(fileName);
}
