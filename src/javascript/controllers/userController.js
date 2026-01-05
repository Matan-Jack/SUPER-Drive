// controllers/userController.js
const userService = require('../services/userServices');
const fileService = require('../services/fileServices');

/**
 * POST /api/users
 */
async function createUser(req, res) {
  const { username, password, name, image } = req.body;

  // 1) Required fields
  if (!username || !password || !name || !image) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  
  // 2) Types
  if (typeof username !== 'string' || typeof password !== 'string' || typeof name !== 'string' || typeof image !== 'string') {
    return res.status(400).json({ error: 'Invalid data type' });
  }

  //trim() removes extra spaces from the beginning and end of a string
  const usernameTrim = username.trim();
  const nameTrim = name.trim();
  const imageTrim = image.trim();

  // 3) Username (format)
  if (usernameTrim.length < 3 || usernameTrim.length > 20) {
    return res.status(400).json({ error: 'Invalid username: must be 3-20 characters' });
  }
  const usernameRe = /^[A-Za-z][A-Za-z0-9_]*$/;
  if (!usernameRe.test(usernameTrim)) {
    return res.status(400).json({
      error: 'Invalid username: must start with a letter and contain only letters/digits/_'
    });
  }

  // 4) Username (already exists)
  if (userService.findByUsername(usernameTrim)) {
    return res.status(400).json({ error: 'Username already exists' });
  }

  // 5) Password
  if (password.length < 8 || password.length > 64) {
    return res.status(400).json({ error: 'Invalid password: must be 8-64 characters' });
  }

  const passwordRe = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[^\s]+$/;
  if (!passwordRe.test(password)) {
    return res.status(400).json({
      error: 'Invalid password: must include upper+lower+digit and contain no spaces'
    });
  }

  // 6) Name
  if (nameTrim.length < 2 || nameTrim.length > 50) {
    return res.status(400).json({ error: 'Invalid name: must be 2-50 characters' });
  }

  const nameRe = /^[\p{L}][\p{L}\p{M} '’-]*[\p{L}]$/u;
  if (!nameRe.test(nameTrim)) {
    return res.status(400).json({
      error: "Invalid name: letters only (Heb/Eng ok), may include spaces / ' / -"
    });
  }

  // 7) Image (Base64 Data URL)
  /*
  This checks that the image starts with data:image/...;base64,
  only image types are allowed, so where we expect a specific type: we put an appropriate formats options that we might receive.
  And there must be information after the comma. If it doesn't meet this- it's not an image.
  */
  const dataUrlRe = /^data:(image\/(png|jpeg|jpg|gif|webp));base64,(.+)$/i;
  /*
  The reason we now used match and not Test is that test only answers the question of whether it matches the pattern,
  whereas Match also answers this question, and also says that if it does, give me the internal parts.
  That is, we both check if it is correct and also extract the Base64 itself from the string.
  */
  const m = imageTrim.match(dataUrlRe);
  if (!m) {
    return res.status(400).json({
      error: 'Invalid image: must be a base64 data URL (png/jpg/jpeg/gif/webp)'
    });
  }
  const mimeType = m[1];
  const imageExtension = m[2];
  const base64 = m[3];
  // Attempt to decode the Base64: If it's not real base64, cut in the middle, etc. - it will throw an error and we'll catch it.
  let buf;
  try {
    buf = Buffer.from(base64, 'base64');
  } catch (e) {
    return res.status(400).json({ error: 'Invalid image: base64 decode failed' });
  }
  // Checking that the image is not empty
  if (!buf || buf.length === 0) {
    return res.status(400).json({ error: 'Invalid image: empty data' });
  }
  // Image size limitation
  const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // 2MB
  if (buf.length > MAX_IMAGE_BYTES) {
    return res.status(400).json({ error: 'Invalid image: file too large (max 2MB)' });
  }

  // 8) Create image file
  const imageName = `profile_${usernameTrim}.${imageExtension}`;
  let imageFile;
  try {
    imageFile = await fileService.createFile({
      name: imageName,
      parentId: '/server_data/users_img',
      ownerId: null,
      content: base64,
      type: 'image',
      mimeType: mimeType,
    });
  } catch (err) {
    console.error("Error creating image file:", err);
    return res.status(500).json({ error: "Failed to create image file" });
  }

  // 9) Create user
  const user = userService.createUser({
    username: usernameTrim,
    password: password,
    name: nameTrim,
    imageId: imageFile.id,
  });

   // 10) Create user folders: home + system (Star/Trash)
  try {
    const home = await fileService.createDir({
      name: usernameTrim,
      parentId: 'root',
      ownerId: user.id
    });

    const trash = await fileService.createDir({
      name: 'Trash',
      parentId: home.id,
      ownerId: user.id
    });
    trash.isSystem = true;

    const star = await fileService.createDir({
      name: 'Star',
      parentId: home.id,
      ownerId: user.id
    });
    star.isSystem = true;

    userService.updateUserDirs(user.id, {
      homeDirId: home.id,
      trashDirId: trash.id,
      starDirId: star.id
    });
  } catch (e) {
    console.error("Failed creating default user folders:", e);
    return res.status(500).json({ error: "Failed creating user folders" });
  }

  res
    .status(201)
    .location(`/api/users/${user.id}`)
    .send();
}

/**
 * GET /api/users/:id
 */
function getUser(req, res) {
  const user = userService.getUserById(req.params.id);

  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  res.status(200).json(user);
}

module.exports = {
  createUser,
  getUser
};
