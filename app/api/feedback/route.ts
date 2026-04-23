import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const sheetId = '1deFxvBGEp2Dal-tYcAcuzlpwXZsr7JmLAIKvTTAlC0A';
    const response = await fetch(`https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=out:json`, {
      next: { revalidate: 3600 } // Cache for 1 hour
    });
    
    const text = await response.text();
    // The response is wrapped in Google's visualization function. We need to extract the JSON.
    // e.g. /*O_o*/\ngoogle.visualization.Query.setResponse({"version":"0.6","reqId":"0","status":"ok","sig":"...","table":{"cols":[...],"rows":[...]}});
    const match = text.match(/google\.visualization\.Query\.setResponse\((.*)\);/);
    
    if (!match || match.length < 2) {
      throw new Error('Failed to parse Google Sheets response');
    }

    const data = JSON.parse(match[1]);
    const rows = data.table.rows;
    // Assuming columns are like: 0: Timestamp, 1: Name, 2: Feedback/Role etc.
    // Let's grab all columns and provide them to frontend
    const cols = data.table.cols.map((c: any) => c.label);

    const formattedFeedback = rows.map((row: any) => {
      const rowData: Record<string, string> = {};
      row.c.forEach((cell: any, index: number) => {
        if (cols[index]) {
            rowData[cols[index]] = cell ? cell.v : '';
        } else {
            rowData[`Column${index}`] = cell ? cell.v : '';
        }
      });
      return rowData;
    });

    // Filter out rows that are completely empty
    const validFeedback = formattedFeedback.filter((item: any) => Object.values(item).some(v => Boolean(v)));

    return NextResponse.json({ feedback: validFeedback });
  } catch (error) {
    console.error('Feedback fetch error:', error);
    return NextResponse.json({ error: 'Failed to fully load feedback' }, { status: 500 });
  }
}
