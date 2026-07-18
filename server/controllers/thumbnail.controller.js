const fs = require('fs');
const path = require('path');

exports.saveThumbnail = (req, res) => {
  try {
    const { dataUrl, filename } = req.body;
    if (!dataUrl || !filename) {
      return res.status(400).json({ error: 'Missing dataUrl or filename' });
    }
    const base64Data = dataUrl.replace(/^data:image\/\w+;base64,/, "");
    const buffer = Buffer.from(base64Data, 'base64');
    // __dirname is server/controllers, so go up 2 directories to server/../
    const targetDir = path.join(__dirname, '..', '..', 'client', 'public', 'assets', 'sakura theme');

    if (!fs.existsSync(targetDir)) {
      fs.mkdirSync(targetDir, { recursive: true });
    }

    const targetPath = path.join(targetDir, filename);
    fs.writeFileSync(targetPath, buffer);
    console.log(`Saved thumbnail frame to: ${targetPath}`);
    res.json({ success: true, path: targetPath });
  } catch (err) {
    console.error('Failed to save thumbnail:', err);
    res.status(500).json({ error: err.message });
  }
};
