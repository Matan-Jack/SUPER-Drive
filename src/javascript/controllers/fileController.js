const { sendCommandAndReceiveRaw } = require('../services/communicationModule');
const { fileServices } = require('../services/fileServices');


/**
 * POST /api/files
 */
async function createFile(req, res, next) {
  const { name, content, type, ppid } = req.body;
  const uid = req.headers['x-user-id'];
    if (uid) {
    res.setHeader('x-user-id', uid);
    }
  if (!name) {
    return res.status(400).json({ error: 'Missing file name' });
  }
  if (ppid) {
    try {
      const parent = fileServices.getFileById(ppid);
      if (!parent) {
        return res.status(404).json({ error: 'Parent not found' });
      }
      if (parent.type !== 'folder') {
        return res.status(400).json({ error: 'Parent is not a folder' });
      }
      const file = fileServices.createFile({ name, type: 'file', parentId: ppid, ownerId: uid });
      while (parent.parentId) {
        parent = fileServices.getFileById(parent.parentId)
        if (parent.type !== 'folder') {
          return res.status(400).json({ error: 'Parent is not a folder' });
        }
      }

    } catch (err) {
      next(err);
    }
  } 


  if (type === 'folder') {
    try {
      const file = fileServices.createFile({ name, type: 'folder', ownerId: uid  });
      const command = `POST ${name}`;
      const raw = await sendCommandAndReceiveRaw(command);

      if (!raw.startsWith('200')) {
      }

      res.status(201).send();
    } catch (err) {
      next(err);
    }
  }
  try {
    const file = fileServices.createFile({ name, type: 'file', ownerId: uid,  });
    const command = `POST ${name} ${content || ''}`;
    const raw = await sendCommandAndReceiveRaw(command);

    if (!raw.startsWith('200')) {
      return res.status(500).json({ error: 'File server error' });
    }

    res.status(201).send();
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/files
 */
async function getFiles(req, res, next) {
  try {
    const raw = await sendCommandAndReceiveRaw('LS');

    if (raw.startsWith('404')) {
      return res.status(200).json([]);
    }

    const [, body] = raw.split('\n\n');
    const files = body ? body.split(' ').filter(Boolean) : [];

    res.status(200).json(files);
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/files/:id
 */
async function getFile(req, res, next) {
  const { id } = req.params;

  try {
    const raw = await sendCommandAndReceiveRaw(`GET ${id}`);

    if (raw.startsWith('404')) {
      return res.status(404).json({ error: 'File not found' });
    }

    if (!raw.startsWith('200')) {
      return res.status(500).json({ error: 'File server error' });
    }

    const [, content] = raw.split('\n\n');
    res.status(200).json({ id, content });
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /api/files/:id
 */
async function editFile(req, res, next) {
  const { id } = req.params;
  const { content } = req.body;

  if (content === undefined) {
    return res.status(400).json({ error: 'Missing content' });
  }

  try {
    const raw = await sendCommandAndReceiveRaw(
      `PATCH -content ${id} ${content}`
    );

    if (raw.startsWith('404')) {
      return res.status(404).json({ error: 'File not found' });
    }

    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

/**
 * DELETE /api/files/:id
 */
async function deleteFile(req, res, next) {
  const { id } = req.params;

  try {
    const raw = await sendCommandAndReceiveRaw(`DEL ${id}`);

    if (raw.startsWith('404')) {
      return res.status(404).json({ error: 'File not found' });
    }

    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createFile,
  getFiles,
  getFile,
  editFile,
  deleteFile
};
