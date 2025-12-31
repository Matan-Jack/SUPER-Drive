import { useEffect, useState } from "react";

export default function MainLoggedIn() {
  const [files, setFiles] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadFiles() {
      try {
        const token = localStorage.getItem("token");

        const res = await fetch("http://localhost:3000/api/files", {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        if (!res.ok) {
          throw new Error("Unauthorized");
        }

        const data = await res.json();
        setFiles(data);
      } catch (err) {
        setError(err.message);
      }
    }

    loadFiles();
  }, []);

  return (
    <div>
      <h2>My Files</h2>
      {error && <p>{error}</p>}
      <pre>{JSON.stringify(files, null, 2)}</pre>
    </div>
  );
}
