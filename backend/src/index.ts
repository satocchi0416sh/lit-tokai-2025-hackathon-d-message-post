import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import multer, { StorageEngine } from 'multer';
import path from 'path';
import fs from 'fs';
import { db } from './db';
import { mentors, messages } from './db/schema';
import { eq } from 'drizzle-orm';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// アップロード用ディレクトリを作成
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer設定（音声ファイルアップロード用）
const storage: StorageEngine = multer.diskStorage({
  destination: (req: any, file: any, cb: any) => {
    cb(null, uploadDir);
  },
  filename: (req: any, file: any, cb: any) => {
    const timestamp = Date.now();
    const originalName = file.originalname;
    const extension = path.extname(originalName);
    cb(null, `audio_${timestamp}${extension}`);
  },
});

const upload = multer({
  storage,
  fileFilter: (req: any, file: any, cb: any) => {
    // 音声ファイルのみ許可
    const allowedMimeTypes = ['audio/wav', 'audio/mpeg', 'audio/mp3', 'audio/ogg'];
    if (allowedMimeTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('音声ファイルのみアップロード可能です'));
    }
  },
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB制限
  },
});

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(uploadDir));

// ヘルスチェック
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// メンター関連API
app.get('/api/mentors', async (req, res) => {
  try {
    const allMentors = await db.select().from(mentors);
    res.json(allMentors);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch mentors' });
  }
});

app.post('/api/mentors', async (req, res) => {
  try {
    const { name, photo_url, course } = req.body;
    const newMentor = await db.insert(mentors).values({ 
      name, 
      photo_url, 
      course
    }).returning();
    res.status(201).json(newMentor[0]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create mentor' });
  }
});

// 特定メンターのメッセージ一覧
app.get('/api/mentors/:id/messages', async (req, res) => {
  try {
    const mentorId = parseInt(req.params.id);
    const mentorMessages = await db.select()
      .from(messages)
      .where(eq(messages.mentor_id, mentorId));
    res.json(mentorMessages);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
});

// メッセージ関連API
app.get('/api/messages', async (req, res) => {
  try {
    const allMessages = await db.select().from(messages);
    res.json(allMessages);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
});

// 音声メッセージアップロード
app.post('/api/messages', upload.single('audio'), async (req: any, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Audio file is required' });
    }

    const { mentor_id, recorded_at, metadata } = req.body;
    const audioFilePath = `/uploads/${req.file.filename}`;
    
    const newMessage = await db.insert(messages).values({
      mentor_id: parseInt(mentor_id),
      audio_file_path: audioFilePath,
      original_filename: req.file.originalname,
      file_size: req.file.size,
      recorded_at: recorded_at ? new Date(recorded_at) : new Date(),
      metadata: metadata || null,
    }).returning();
    
    res.status(201).json(newMessage[0]);
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Failed to upload message' });
  }
});


app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});