# Web App User Guide

This guide explains how to use the SUPER Drive web application. Learn how to sign up, manage your files, and use the application's features.

---

## Entering the Web App
Right after entering the web app, you will be naviagted to the Welome page. From here you can navigate yourself to the Login Page

![Screenshot of the user welcome page.](../../image/ui-web-welcome-page.png)

## 1. Getting Started: Sign Up & Login

### Creating an Account

First, you'll need to create an account.

1.  From the welcome page, click the **"Register"** link.
2.  Fill out the form with your details: a username, password, display name, and a profile picture.
3.  Click **"Register"**. You will be taken to the login page.

![Screenshot of the user registration form.](../../image/ui-web-register.png)

### Signing In

Once you have an account, you can sign in.

1.  On the login page, enter the username and password you registered with.
2.  Click **"Sign in"** to access your drive.

![Screenshot of the user login form.](../../image/ui-web-login.png)

---

## 2. Navigating Your Drive

After signing in, you'll see your main dashboard. This is where you can find and manage all of your files.

### Understanding the Layout

The dashboard has three main parts:
-   **Top Bar:** Use the **Search Bar** to find files, switch between light and dark modes with the **Theme Toggle**, or **Sign Out**.
-   **Sidebar:** Use the navigation links to switch between different views like `My Drive`, `Favorites`, and `Trash`.
-   **File Display Area:** This is where your files and folders are shown.

![Screenshot of the main dashboard layout.](../../image/ui-web-dashboard-layout.png)

### Moving Through Folders

-   **To open a folder:** Double-click on it.
-   **To go back:** Use the breadcrumb path at the top of the file list to jump back to any parent folder.

![Screenshot showing the breadcrumb navigation.](../../image/ui-web-folder-navigation1.png)

![Screenshot showing the breadcrumb navigation after double clik.](../../image/ui-web-folder-navigation2.png)

---

## 3. Managing Your Files & Folders

Here’s how to perform common file operations.

### How to Create Files and Folders

1.  Click the **"New"** button in the sidebar.
2.  Choose **"New File"** or **"New Folder"**.
3.  In the popup that appears, type a name and click **"Save"**.

![Screenshot of the prompt for naming a new file or folder.](../../image/ui-web-new-file-button.png)

### How to View and Edit Files

-   **To view a file:** Click on it. A viewer will open, showing the file's contents.

![Screenshot of the file viewer.](../../image/ui-web-file-viewer.png)

-   **To edit a text file:** While viewing it, click the **"Edit"** button. You can now change the file's name or its content.

![Screenshot of the file editor.](../../image/ui-web-file-editor.png)

### How to Rename and Move

-   **To rename an item:** Click on the three dots on the right side of the item and choose **"Rename"**. Type the new name and save.

![Screenshot of the rename modal.](../../image/ui-web-rename-file.png)

-   **To move an item:** Click on the three dots on the right side of the item and choose **"Move"**. A folder picker will appear, allowing you to select a new location for your file or folder.

![Screenshot of the folder picker for moving a file.](../../image/ui-web-move-file.png)

---

## 4. Sharing with Others

You can share your files and folders with other users.

1.  Click on the share icon or the three dots on the right side of the item you want to share and select **"Share"**.
2.  In the share window, enter the username of the person you want to share with.
3.  Choose a permission level:
    -   **Viewer:** Lets the user see the file.
    -   **Editor:** Lets the user see and edit the file.
    -   **Remove:** Takes away access from a user.
4.  Click **"Share"** to finish.

![Screenshot of the share window.](../../image/ui-web-share.png)

---

## 5. Special Features

Use these features to keep your drive organized.

### Favorites

Use Favorites to keep track of your most important files.

-   **To add or remove from a favorited List:** Click on the star icon.
-   **To see your favorites:** Click the **"Favorites"** link in the sidebar.

![Screenshot of the 'Add to Favorites' option.](../../image/ui-web-favorite-action.png)

### Trash

Deleted files go to the Trash, so you can recover them if you make a mistake.

-   **To trash an item:** Click on the trash icon.
-   **To restore an item:** Go to the **"Trash"** view from the sidebar, and click on the restore icon.
-   **To permenentaly delete an item:** Go to the **"Trash"** view from the sidebar, and click on the X icon.
-   **To Empty the trash:** Click **"Empty Trash**"

![Screenshot of the 'Move to Trash' option.](../../image/ui-web-trash-action.png)

---

## 6. Using the Sidebar Views

The sidebar lets you see your files in different ways.

-   **My Drive:** Shows all your files and folders.
-   **Shared With Me:** Shows files others have shared with you.
-   **Recent:** Shows files you've recently opened.
-   **Favorites:** Shows all your favorited items.
-   **Trash:** Shows your deleted items. You can also click **"Empty Trash"** here to permanently delete everything inside.

![Screenshot of the Side Bar.](../../image/ui-web-sidebar.png)

---

## 7. Searching Your Drive

You can easily find any file or folder.

1.  Type what you're looking for in the **Search Bar** at the top of the page.
2.  The file list will automatically update to show you the results.

![Screenshot of search results.](../../image/ui-web-search-results.png)

---

## 8. Feature Rules and Permissions

To ensure a clear and predictable user experience, SUPER Drive operates under a specific set of rules for sharing, deleting, and uploading files.

### A. Sharing and Permissions

-   **Receiving Files:** When a file is shared with you, it will appear in your **"Shared With Me"** view. From there, you can favorite it (adding it to your **"Favorites"** view) or view it (which adds it to your **"Recent"** files).
-   **Permission Removal:** If an owner revokes your permissions, the file will be removed from your "Shared With Me" and "Favorites" lists. However, it will remain in your "Recent" history as a record of a file you once had access to.
-   **Permission to Share:** You must have **"Editor"** permissions on a file to be able to share it with other users.
-   **Moving Files:** Only the **owner** of a file or folder has the permission to move it to a different location.

### B. Trash and Deletion

-   **Personal Trash:** When you move a file to the trash (whether it's one you own or one that was shared with you), it is moved to your personal **"Trash"** view. For a shared file, this action only removes it from your view; it does not affect the owner or other collaborators. Deleting the file from your trash simply removes your access permissions.
-   **Owner's Trash:** If the **owner** of a file moves it to the trash, it is effectively trashed for **everyone** who has access. The file enters a "trashed" state and is not accessible to anyone until the owner restores it.

### C. Uploading Files

-   **File Type and Size Limits:** The system only accepts uploads of known image files (e.g., PNG, JPG) and text-based files. Additionally, all uploaded files are subject to a **2MB size limit**.
-   **Upload Location:** Files are always uploaded to the folder you are currently viewing. If you are in a root-level view like "My Drive," the file will be added to the root directory.
