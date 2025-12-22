# API Examples (Permissions)

This section demonstrates a complete workflow for managing file and directory permissions.

**Note:** These examples assume the server is running on `localhost:3000`. We will use placeholder IDs like `<file_id>` and `<user_id>`, which you should replace with actual IDs returned by the API.

---

### 1. Create a User (Owner)

First, create the user who will own the file. We'll refer to their ID as `<owner_id>`.

```bash
curl -i -X POST http://localhost:3000/api/users \
-H "Content-Type: application/json" \
-d '{"username": "owneruser", "password": "password123", "name": "Owner User"}'
```

---

### 2. Create a Second User

Next, create another user who will be granted permissions. We'll refer to their ID as `<grantee_id>`.

```bash
curl -i -X POST http://localhost:3000/api/users \
-H "Content-Type: application/json" \
-d '{"username": "granteeuser", "password": "password456", "name": "Grantee User"}'
```

---

### 3. Create a File

The owner creates a file. Note the file's ID from the response as `<file_id>`.

```bash
curl -i -X POST http://localhost:3000/api/files \
-H "Content-Type: application/json" \
-H "x-user-id: <owner_id>" \
-d '{"name": "Permissions Demo.txt", "type": "file", "content": "This is a file for demonstrating permissions."}'
```

---

### 4. Grant Read-Only Permission

The owner gives the grantee read-only access (`[true, false]`).

```bash
curl -i -X POST http://localhost:3000/api/files/<file_id>/permissions \
-H "Content-Type: application/json" \
-H "x-user-id: <owner_id>" \
-d '{"pId": "<grantee_id>", "permissions": [true, false]}'
```

---

### 5. Get All Permissions for the File

Retrieve all permissions to verify the new rule.

```bash
curl -i -X GET http://localhost:3000/api/files/<file_id>/permissions \
-H "x-user-id: <owner_id>"
```

---

### 6. Update Permission to Read-Write

The owner updates the grantee's access to read-write (`[true, true]`).

```bash
curl -i -X PATCH http://localhost:3000/api/files/<file_id>/permissions/<grantee_id> \
-H "Content-Type: application/json" \
-H "x-user-id: <owner_id>" \
-d '{"permissions": [true, true]}'
```

---

### 7. Delete a Permission

The owner revokes the grantee's permissions for the file.

```bash
curl -i -X DELETE http://localhost:3000/api/files/<file_id>/permissions/<grantee_id> \
-H "x-user-id: <owner_id>"
```
**Important Note:** As of the current implementation, the server **stores** these permissions but does not **enforce** them. Implementing the actual permission checks is a required next step for the application to be secure.

---
# API Examples (File & Directory Flow)

This section demonstrates a complete workflow for creating, organizing, and cleaning up files and directories.

---

### 1. Create a Directory (`dir1`)

Create a new directory named "My Documents" in the root. Note its ID as `<dir1_id>`.

```bash
curl -i -X POST http://localhost:3000/api/files \
-H "Content-Type: application/json" \
-d '{"name": "My Documents", "type": "dir", "parentId": "root"}'
```

---

### 2. Create a File (`file1`) inside `dir1`

Create a file named "My Notes.txt" inside the directory just created. Note its ID as `<file1_id>`.

```bash
curl -i -X POST http://localhost:3000/api/files \
-H "Content-Type: application/json" \
-d '{"name": "My Notes.txt", "type": "file", "parentId": "<dir1_id>", "content": "This is a note."}'
```

---

### 3. Get `file1` Information

Retrieve the metadata and content for `<file1_id>`.

```bash
curl -i -X GET http://localhost:3000/api/files/<file1_id>
```

---

### 4. Create a Second Directory (`dir2`)

Create another directory named "Archives" in the root. Note its ID as `<dir2_id>`.

```bash
curl -i -X POST http://localhost:3000/api/files \
-H "Content-Type: application/json" \
-d '{"name": "Archives", "type": "dir", "parentId": "root"}'
```

---

### 5. Move `dir1` into `dir2`

Move the "My Documents" directory (`<dir1_id>`) into the "Archives" directory (`<dir2_id>`).

```bash
curl -i -X PATCH http://localhost:3000/api/files/<dir1_id> \
-H "Content-Type: application/json" \
-d '{"parentId": "<dir2_id>"}'
```

---

### 6. Move `file1` to the Root Directory

Move "My Notes.txt" (`<file1_id>`) into the root directory.

```bash
curl -i -X PATCH http://localhost:3000/api/files/<file1_id> \
-H "Content-Type: application/json" \
-d '{"parentId": "root"}'
```

---

### 7. Delete All Created Nodes

Clean up by deleting `<dir2_id>` (which recursively deletes `<dir1_id>`) and `<file1_id>`.

```bash
# Delete dir2 (and dir1 inside it)
curl -i -X DELETE http://localhost:3000/api/files/<dir2_id>

# Delete file1
curl -i -X DELETE http://localhost:3000/api/files/<file1_id>
```

---
# API Examples (Search Flow)

This section demonstrates the search functionality. The pattern used in these examples is "Project".

### 1. Initial Search (No Matches)

Search when no files exist. The result is an empty array.

```bash
curl -i -X GET http://localhost:3000/api/search/Project
```

### 2. Create a Non-Matching File and Search Again

Create a file that does not match the pattern. The result is still an empty array.

```bash
# Create a non-matching file
curl -i -X POST http://localhost:3000/api/files \
-H "Content-Type: application/json" \
-d '{"name": "report.txt", "parentId": "root", "content": "Meeting notes for Q4"}'

# Search again
curl -i -X GET http://localhost:3000/api/search/Project
```

### 3. Create Matching Nodes

Create a directory and two files that match "Project". Note their IDs from the responses.
- `Project Alpha` directory (matches by name). Note its ID as `<dir_alpha_id>`.
- `Project Plan.docx` file (matches by name).
- `Budget.xlsx` file (matches by content).

```bash
# Create the directory "Project Alpha"
curl -i -X POST http://localhost:3000/api/files \
-H "Content-Type: application/json" \
-d '{"name": "Project Alpha", "type": "dir", "parentId": "root"}'

# Create "Project Plan.docx" inside "Project Alpha"
curl -i -X POST http://localhost:3000/api/files \
-H "Content-Type: application/json" \
-d '{"name": "Project Plan.docx", "parentId": "<dir_alpha_id>", "content": "Initial plan"}'

# Create "Budget.xlsx" inside "Project Alpha"
curl -i -X POST http://localhost:3000/api/files \
-H "Content-Type: application/json" \
-d '{"name": "Budget.xlsx", "parentId": "<dir_alpha_id>", "content": "Details for the Project budget"}'
```

### 4. Search for "Project" (Multiple Matches)

A search for "Project" now returns the three matching nodes created above.

```bash
curl -i -X GET http://localhost:3000/api/search/Project
```

### 5. Create a Duplicate Name and Search Again

Create another file with the same name in a different directory to show that search finds all instances.
- First, create a new "Personal" directory. Note its ID as `<dir_personal_id>`.
- Then, create the duplicate "Project Plan.docx" inside it.

```bash
# Create the "Personal" directory
curl -i -X POST http://localhost:3000/api/files \
-H "Content-Type: application/json" \
-d '{"name": "Personal", "type": "dir", "parentId": "root"}'

# Create the second "Project Plan.docx" inside "Personal"
curl -i -X POST http://localhost:3000/api/files \
-H "Content-Type: application/json" \
-d '{"name": "Project Plan.docx", "parentId": "<dir_personal_id>", "content": "Another plan"}'

# Search for "Project" again
curl -i -X GET http://localhost:3000/api/search/Project
```
The final search will return an array of four objects: the "Project Alpha" directory, the "Budget.xlsx" file, and both "Project Plan.docx" files.

```
```