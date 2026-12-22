export async function uploadMedia(file) {
  const cloud = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
  const preset = import.meta.env.VITE_CLOUDINARY_PRESET;
  if (!cloud || !preset) throw new Error('Configure Cloudinary in frontend/.env first.');
  const data = new FormData();
  data.append('file', file);
  data.append('upload_preset', preset);
  const response = await fetch('https://api.cloudinary.com/v1_1/' + encodeURIComponent(cloud) + '/image/upload', {
    method: 'POST', body: data,
  });
  const result = await response.json();
  if (!response.ok || !result.secure_url) throw new Error(result.error?.message || 'Upload failed.');
  return result.secure_url;
}
