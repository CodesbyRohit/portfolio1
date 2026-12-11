import { useEffect, useRef, useState } from 'react';
import Icon from './Icon';
import { person } from '../data/town';
import valley from '../assets/town/valley.webp';

export default function PostcardModal() {
  const canvasRef = useRef(null);
  const [recipient, setRecipient] = useState('Friend');
  const [note, setNote] = useState(
    'Exploring Rohit’s little mountain town — stop by the Workshop and Community Café!',
  );
  const [status, setStatus] = useState('');

  useEffect(() => {
    let active = true;
    const img = new Image();
    img.src = valley;
    img.onload = () => {
      if (!active || !canvasRef.current) return;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      const w = canvas.width;
      const h = canvas.height;

      // Warm linen card backdrop
      ctx.fillStyle = '#fbf6e9';
      ctx.fillRect(0, 0, w, h);

      // Classic striped airmail border
      const stripeW = 28;
      for (let x = 0; x < w; x += stripeW * 2) {
        ctx.fillStyle = '#b44c31';
        ctx.fillRect(x, 0, stripeW, 12);
        ctx.fillRect(x, h - 12, stripeW, 12);
        ctx.fillStyle = '#284a37';
        ctx.fillRect(x + stripeW, 0, stripeW, 12);
        ctx.fillRect(x + stripeW, h - 12, stripeW, 12);
      }

      // Left valley illustration frame
      const pad = 42;
      const artW = 555;
      const artH = h - pad * 2;
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(pad, pad, artW, artH, 16);
      ctx.clip();
      const scale = Math.max(artW / img.width, artH / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      ctx.drawImage(img, pad - (dw - artW) * 0.65, pad - (dh - artH) * 0.5, dw, dh);
      ctx.restore();

      ctx.strokeStyle = '#cfc4aa';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(pad, pad, artW, artH, 16);
      ctx.stroke();

      // Vertical postcard divider
      ctx.strokeStyle = '#d6ccb5';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(632, 54);
      ctx.lineTo(632, h - 54);
      ctx.stroke();

      // Postage stamp top-right
      const sx = w - 165;
      const sy = 50;
      ctx.fillStyle = '#284a37';
      ctx.fillRect(sx, sy, 114, 134);
      ctx.strokeStyle = '#fbf6e9';
      ctx.lineWidth = 3;
      ctx.setLineDash([6, 4]);
      ctx.strokeRect(sx + 6, sy + 6, 102, 122);
      ctx.setLineDash([]);
      ctx.fillStyle = '#f4c66a';
      ctx.font = '700 13px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('MUMBAI · IN', sx + 57, sy + 42);
      ctx.fillStyle = '#fff9ec';
      ctx.font = '700 18px Fraunces, Georgia, serif';
      ctx.fillText('DEV', sx + 57, sy + 76);
      ctx.fillText('TOWN', sx + 57, sy + 98);

      // Circular postal cancellation mark beside stamp
      ctx.save();
      ctx.strokeStyle = 'rgba(174, 75, 48, 0.52)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(sx - 34, sy + 68, 30, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(sx - 34, sy + 68, 22, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(174, 75, 48, 0.65)';
      ctx.font = '800 9px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('SAHYADRI', sx - 34, sy + 64);
      ctx.fillText('VALLEY', sx - 34, sy + 76);
      ctx.restore();

      // Postcard greeting copy
      const rx = 668;
      ctx.textAlign = 'left';
      ctx.fillStyle = '#ae4b30';
      ctx.font = '800 13px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('GREETINGS FROM MY LITTLE DEVELOPER TOWN', rx, 82);

      ctx.fillStyle = '#223b30';
      ctx.font = '700 34px Fraunces, Georgia, serif';
      ctx.fillText(`Dear ${(recipient || 'Friend').slice(0, 22)},`, rx, 136);

      // Wrapped message
      ctx.fillStyle = '#354338';
      ctx.font = '500 20px "Plus Jakarta Sans", sans-serif';
      const words = (note || '').slice(0, 140).split(/\s+/);
      let line = '';
      let ly = 215;
      for (const word of words) {
        const test = line ? `${line} ${word}` : word;
        if (ctx.measureText(test).width > 460) {
          ctx.fillText(line, rx, ly);
          line = word;
          ly += 32;
        } else {
          line = test;
        }
      }
      if (line) ctx.fillText(line, rx, ly);

      // Signature & address lines
      ctx.strokeStyle = '#d6ccb5';
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(rx, 468 + i * 54);
        ctx.lineTo(w - 54, 468 + i * 54);
        ctx.stroke();
      }
      ctx.fillStyle = '#223b30';
      ctx.font = '700 20px Fraunces, Georgia, serif';
      ctx.fillText(`— ${person.name}`, rx, 456);
      ctx.fillStyle = '#52624f';
      ctx.font = '600 15px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('A little town. A world of possibilities.', rx, 510);
      ctx.fillText('Made in Mumbai. Open to the world. · codesbyrohit.dev', rx, 564);
    };
    return () => {
      active = false;
    };
  }, [recipient, note]);

  function downloadPng() {
    if (!canvasRef.current) return;
    const link = document.createElement('a');
    link.download = 'Greetings-from-Rohits-Developer-Town.png';
    link.href = canvasRef.current.toDataURL('image/png');
    link.click();
    setStatus('Postcard saved as PNG.');
  }

  async function copyInvite() {
    const url = new URL(location.href);
    url.hash = 'town/plaza';
    try {
      await navigator.clipboard.writeText(url.href);
      setStatus('Friendship Plaza link copied.');
    } catch {
      setStatus(url.href);
    }
  }

  return (
    <div className="postcard-studio">
      <p>
        Personalize a developer postcard from the valley to save or share with a teammate or friend.
      </p>
      <canvas
        ref={canvasRef}
        width={1200}
        height={640}
        className="postcard-canvas"
        aria-label="Preview of personalized developer postcard from Rohit's Developer Town"
      />
      <div className="postcard-fields">
        <label>
          <span>Recipient name</span>
          <input
            type="text"
            maxLength={22}
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
          />
        </label>
        <label>
          <span>Postcard note</span>
          <textarea
            rows={2}
            maxLength={140}
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </label>
      </div>
      <div className="actions">
        <button type="button" className="btn dark" onClick={downloadPng}>
          <Icon name="file" /> Download PNG postcard
        </button>
        <button type="button" className="btn light" onClick={copyInvite}>
          <Icon name="globe" /> Copy Plaza invite link
        </button>
        <a
          className="text-link"
          href={`mailto:${person.email}?subject=${encodeURIComponent('Hello from My Little Developer Town')}&body=${encodeURIComponent(note)}`}
        >
          Email greeting <Icon name="arrow" size={14} />
        </a>
      </div>
      {status && (
        <p role="status" className="share-status">
          {status}
        </p>
      )}
    </div>
  );
}
