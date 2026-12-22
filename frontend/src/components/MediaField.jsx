import { useState } from 'react';
import { uploadMedia } from '../data/uploadMedia';

export default function MediaField({ field, label, initial, setPending }) {
  const multiple = field === 'images';
  const pdf = field === 'catalog';
  const [value, setValue] = useState(Array.isArray(initial) ? initial.join('\n') : initial || '');
  const [progress, setProgress] = useState('');
  const [error, setError] = useState('');
  async function upload(event) {
    const files = Array.from(event.target.files);
    event.target.value = '';
    if (!files.length) return;
    setError('');
    setPending(n => n + 1);
    try {
      if (multiple && files.length + value.split('\n').filter(Boolean).length > 30) throw new Error('Choose up to 30 gallery images.');
      for (const [index, file] of files.entries()) {
        if (pdf ? file.type !== 'application/pdf' : !/^image\/(jpeg|png|webp|avif|gif)$/.test(file.type)) throw new Error('Unsupported file type.');
        setProgress('Uploading ' + (index + 1) + ' of ' + files.length);
        const url = await uploadMedia(file);
        setValue(old => multiple ? [old.trim(), url].filter(Boolean).join('\n') : url);
      }
    } catch (err) { setError(err.message); }
    finally { setProgress(''); setPending(n => n - 1); }
  }
  return <div className="media-field">
    <label>{label}{multiple ? <textarea rows={3} name={field} value={value} readOnly={!!progress} onChange={e => setValue(e.target.value)}/> :
      <input name={field} value={value} readOnly={!!progress} onChange={e => setValue(e.target.value)}/>}</label>
    <label>{progress || (pdf ? 'Upload PDF' : multiple ? 'Upload gallery images' : 'Upload image')}
      <input type="file" multiple={multiple} disabled={!!progress} accept={pdf ? 'application/pdf' : 'image/jpeg,image/png,image/webp,image/avif,image/gif'} onChange={upload}/>
    </label>
    {error && <span role="alert">{error}</span>}
    {!pdf && value.split('\n').filter(url => /^(https:\/\/|\/(?!\/))/.test(url)).map((url,i) => <img key={i} src={url} alt="" loading="lazy"/>)}
  </div>;
}
