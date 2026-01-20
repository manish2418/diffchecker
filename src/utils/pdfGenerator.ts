import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { ComparisonResult, calculateChangeValue } from './comparisonEngine';
import { AIInsight } from './aiInsights';

declare module 'jspdf' {
  interface jsPDF {
    autoTable: (options: any) => void;
    lastAutoTable?: {
      finalY: number;
    };
  }
}

export const generatePDFReport = (
  results: ComparisonResult[],
  prevFileName: string,
  currentFileName: string,
  aiInsights: AIInsight[] = []
) => {
  try {
    if (!results || results.length === 0) {
      alert('No comparison results to generate PDF');
      return;
    }

    const doc = new jsPDF();
    let yPosition = 20;

    doc.setFontSize(20);
    doc.text('Excel Comparison Report', 14, yPosition);
    yPosition += 10;

    doc.setFontSize(12);
    doc.text(`Previous File: ${prevFileName}`, 14, yPosition);
    yPosition += 7;
    doc.text(`Current File: ${currentFileName}`, 14, yPosition);
    yPosition += 7;
    doc.text(`Generated: ${new Date().toLocaleString()}`, 14, yPosition);
    yPosition += 15;

    results.forEach((result, sheetIndex) => {
      if (yPosition > 250) {
        doc.addPage();
        yPosition = 20;
      }

      doc.setFontSize(16);
      doc.text(`Sheet ${sheetIndex + 1} - Summary`, 14, yPosition);
      yPosition += 10;

      doc.setFontSize(10);
      const summaryData = [
        ['Added', result.summary.added.toString()],
        ['Removed', result.summary.removed.toString()],
        ['Modified', result.summary.modified.toString()],
        ['Total Changes', result.summary.totalChanges.toString()],
      ];

      try {
        (doc as any).autoTable({
          startY: yPosition,
          head: [['Category', 'Count']],
          body: summaryData,
          theme: 'striped',
          headStyles: { fillColor: [59, 130, 246] },
        });

        yPosition = (doc as any).lastAutoTable?.finalY ? (doc as any).lastAutoTable.finalY + 15 : yPosition + 30;
      } catch (tableError) {
        console.warn('AutoTable failed, using manual table:', tableError);
        yPosition += 5;
        summaryData.forEach((row) => {
          doc.text(`${row[0]}: ${row[1]}`, 14, yPosition);
          yPosition += 7;
        });
        yPosition += 5;
      }

      const significantChanges = result.changes
        .filter((c) => c.type !== 'unchanged')
        .slice(0, 50);

      if (significantChanges.length > 0) {
        if (yPosition > 200) {
          doc.addPage();
          yPosition = 20;
        }

        doc.setFontSize(14);
        doc.text('Key Changes', 14, yPosition);
        yPosition += 10;

        const tableData = significantChanges.map((change) => {
          const changeValue = calculateChangeValue(change.oldValue, change.newValue);
          const isNumeric = !isNaN(changeValue) && change.type === 'modified';
          const changeStr = isNumeric
            ? `${changeValue > 0 ? '+' : ''}${changeValue.toFixed(2)}`
            : '-';

          return [
            change.type.toUpperCase().substring(0, 8),
            String(change.key || '-').substring(0, 20),
            String(change.field || '-').substring(0, 20),
            String(change.oldValue || '-').substring(0, 15),
            String(change.newValue || '-').substring(0, 15),
            changeStr.substring(0, 10),
          ];
        });

        try {
          (doc as any).autoTable({
            startY: yPosition,
            head: [['Type', 'Key', 'Field', 'Old Value', 'New Value', 'Change']],
            body: tableData,
            theme: 'striped',
            headStyles: { fillColor: [59, 130, 246] },
            styles: { fontSize: 7 },
            columnStyles: {
              0: { cellWidth: 20 },
              1: { cellWidth: 35 },
              2: { cellWidth: 35 },
              3: { cellWidth: 30 },
              4: { cellWidth: 30 },
              5: { cellWidth: 20 },
            },
          });

          yPosition = (doc as any).lastAutoTable?.finalY ? (doc as any).lastAutoTable.finalY + 15 : yPosition + 30;
        } catch (tableError) {
          console.warn('AutoTable failed for changes table:', tableError);
          doc.setFontSize(8);
          tableData.slice(0, 20).forEach((row) => {
            if (yPosition > 280) {
              doc.addPage();
              yPosition = 20;
            }
            doc.text(row.join(' | '), 14, yPosition);
            yPosition += 6;
          });
        }
      }
    });

    if (aiInsights.length > 0) {
      if (yPosition > 200) {
        doc.addPage();
        yPosition = 20;
      }

      doc.setFontSize(16);
      doc.text('AI-Powered Insights', 14, yPosition);
      yPosition += 10;

      aiInsights.forEach((insight) => {
        if (yPosition > 250) {
          doc.addPage();
          yPosition = 20;
        }

        doc.setFontSize(12);
        doc.text(`${insight.category} [${insight.severity.toUpperCase()}]`, 14, yPosition);
        yPosition += 7;

        doc.setFontSize(10);
        const splitText = doc.splitTextToSize(insight.insight, 180);
        doc.text(splitText, 14, yPosition);
        yPosition += splitText.length * 5 + 3;

        if (insight.recommendation) {
          doc.setFont('helvetica', 'italic');
          const recText = doc.splitTextToSize(`Recommendation: ${insight.recommendation}`, 180);
          doc.text(recText, 14, yPosition);
          doc.setFont('helvetica', 'normal');
          yPosition += recText.length * 5 + 3;
        }

        yPosition += 5;
      });
    }

    const fileName = `excel-comparison-report-${new Date().toISOString().split('T')[0]}.pdf`;
    doc.save(fileName);
    
    console.log('PDF generated successfully:', fileName);
  } catch (error) {
    console.error('Error generating PDF:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    alert(`Error generating PDF: ${errorMessage}\n\nPlease check the browser console for details.`);
    throw error;
  }
};
