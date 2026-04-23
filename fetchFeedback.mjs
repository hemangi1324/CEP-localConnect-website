import fs from 'fs';

fetch('https://docs.google.com/spreadsheets/d/1deFxvBGEp2Dal-tYcAcuzlpwXZsr7JmLAIKvTTAlC0A/gviz/tq?tqx=out:json')
  .then(r => r.text())
  .then(t => {
    const j = JSON.parse(t.match(/setResponse\((.*)\);/)[1]);
    fs.writeFileSync('feedback.json', JSON.stringify(j, null, 2));
    console.log('done');
  });
