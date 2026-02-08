import type { Invoice } from '@/hooks/useInvoices';
import { format } from 'date-fns';

const itemTypeLabels: Record<string, string> = {
  accommodation: 'Accommodation',
  meal: 'Meal',
  activity: 'Activity/Trek',
  shuttle: 'Shuttle/Transport',
  equipment: 'Equipment Rental',
  other: 'Other',
};

// HTML escape function to prevent XSS attacks
const escapeHtml = (text: string | null | undefined): string => {
  if (!text) return '';
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
};

export function generateInvoicePDF(invoice: Invoice): void {
  // Create a printable HTML document
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    alert('Please allow popups to download the invoice');
    return;
  }

  // Escape all user-controlled data to prevent XSS
  const guestName = escapeHtml(invoice.guests?.full_name) || 'Guest';
  const guestEmail = escapeHtml(invoice.guests?.email);
  const guestPhone = escapeHtml(invoice.guests?.phone);
  const guestAddress = escapeHtml(invoice.guests?.address);
  const guestCountry = escapeHtml(invoice.guests?.country);
  const invoiceNotes = escapeHtml(invoice.notes);

  const itemsHTML = invoice.invoice_items?.map(item => `
    <tr>
      <td style="padding: 12px; border-bottom: 1px solid #e5e7eb;">${escapeHtml(item.description)}</td>
      <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: center;">${escapeHtml(itemTypeLabels[item.item_type] || item.item_type)}</td>
      <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: center;">${item.quantity}</td>
      <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: right;">€${item.unit_price.toFixed(2)}</td>
      <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: right;">€${item.total_price.toFixed(2)}</td>
    </tr>
  `).join('') || '';

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Invoice ${invoice.invoice_number}</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color: #1f2937; line-height: 1.5; }
        .container { max-width: 800px; margin: 0 auto; padding: 40px; }
        .header { display: flex; justify-content: space-between; margin-bottom: 40px; }
        .logo { font-size: 28px; font-weight: bold; color: #b8860b; }
        .invoice-info { text-align: right; }
        .invoice-number { font-size: 24px; font-weight: bold; color: #1f2937; }
        .status { display: inline-block; padding: 4px 12px; border-radius: 4px; font-size: 12px; font-weight: 600; text-transform: uppercase; }
        .status-draft { background: #fef3c7; color: #92400e; }
        .status-sent { background: #dbeafe; color: #1e40af; }
        .status-paid { background: #d1fae5; color: #065f46; }
        .status-cancelled { background: #fee2e2; color: #991b1b; }
        .parties { display: flex; justify-content: space-between; margin-bottom: 40px; }
        .party { flex: 1; }
        .party-title { font-size: 12px; color: #6b7280; text-transform: uppercase; margin-bottom: 8px; }
        .party-name { font-size: 16px; font-weight: 600; margin-bottom: 4px; }
        .party-detail { font-size: 14px; color: #4b5563; }
        .dates { display: flex; gap: 40px; margin-bottom: 40px; padding: 20px; background: #f9fafb; border-radius: 8px; }
        .date-item { }
        .date-label { font-size: 12px; color: #6b7280; text-transform: uppercase; }
        .date-value { font-size: 14px; font-weight: 500; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 24px; }
        th { padding: 12px; text-align: left; background: #f3f4f6; font-size: 12px; text-transform: uppercase; color: #6b7280; }
        th:nth-child(3), th:nth-child(4), th:nth-child(5) { text-align: center; }
        th:last-child { text-align: right; }
        .totals { margin-left: auto; width: 300px; }
        .total-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #e5e7eb; }
        .total-row.final { font-size: 18px; font-weight: bold; border-bottom: none; border-top: 2px solid #1f2937; padding-top: 12px; }
        .notes { margin-top: 40px; padding: 20px; background: #f9fafb; border-radius: 8px; }
        .notes-title { font-size: 12px; color: #6b7280; text-transform: uppercase; margin-bottom: 8px; }
        .footer { margin-top: 60px; text-align: center; color: #6b7280; font-size: 12px; }
        @media print {
          body { print-color-adjust: exact; -webkit-print-color-adjust: exact; }
          .container { padding: 20px; }
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div>
            <div class="logo">Golden Goat</div>
            <div style="color: #6b7280; font-size: 14px;">Mountain Guesthouse & Adventures</div>
          </div>
          <div class="invoice-info">
            <div class="invoice-number">${invoice.invoice_number}</div>
            <div class="status status-${invoice.status}">${invoice.status}</div>
          </div>
        </div>

        <div class="parties">
          <div class="party">
            <div class="party-title">Bill To</div>
            <div class="party-name">${guestName}</div>
            ${guestEmail ? `<div class="party-detail">${guestEmail}</div>` : ''}
            ${guestPhone ? `<div class="party-detail">${guestPhone}</div>` : ''}
            ${guestAddress ? `<div class="party-detail">${guestAddress}</div>` : ''}
            ${guestCountry ? `<div class="party-detail">${guestCountry}</div>` : ''}
          </div>
          <div class="party" style="text-align: right;">
            <div class="party-title">From</div>
            <div class="party-name">Golden Goat Guesthouse</div>
            <div class="party-detail">Mountain Village</div>
            <div class="party-detail">info@goldengoat.com</div>
          </div>
        </div>

        <div class="dates">
          <div class="date-item">
            <div class="date-label">Issue Date</div>
            <div class="date-value">${format(new Date(invoice.issue_date), 'MMMM d, yyyy')}</div>
          </div>
          ${invoice.due_date ? `
          <div class="date-item">
            <div class="date-label">Due Date</div>
            <div class="date-value">${format(new Date(invoice.due_date), 'MMMM d, yyyy')}</div>
          </div>
          ` : ''}
          ${invoice.bookings ? `
          <div class="date-item">
            <div class="date-label">Stay Period</div>
            <div class="date-value">${format(new Date(invoice.bookings.check_in), 'MMM d')} - ${format(new Date(invoice.bookings.check_out), 'MMM d, yyyy')}</div>
          </div>
          ` : ''}
        </div>

        <table>
          <thead>
            <tr>
              <th>Description</th>
              <th style="text-align: center;">Type</th>
              <th style="text-align: center;">Qty</th>
              <th style="text-align: right;">Unit Price</th>
              <th style="text-align: right;">Total</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHTML}
          </tbody>
        </table>

        <div class="totals">
          <div class="total-row">
            <span>Subtotal</span>
            <span>€${invoice.subtotal.toFixed(2)}</span>
          </div>
          ${invoice.tax_rate > 0 ? `
          <div class="total-row">
            <span>Tax (${invoice.tax_rate}%)</span>
            <span>€${invoice.tax_amount.toFixed(2)}</span>
          </div>
          ` : ''}
          <div class="total-row final">
            <span>Total</span>
            <span>€${invoice.total_amount.toFixed(2)}</span>
          </div>
        </div>

        ${invoiceNotes ? `
        <div class="notes">
          <div class="notes-title">Notes</div>
          <div>${invoiceNotes}</div>
        </div>
        ` : ''}

        <div class="footer">
          <p>Thank you for staying with Golden Goat!</p>
          <p>If you have any questions about this invoice, please contact us.</p>
        </div>
      </div>
      <script>
        window.onload = function() {
          window.print();
        }
      </script>
    </body>
    </html>
  `;

  printWindow.document.write(html);
  printWindow.document.close();
}
