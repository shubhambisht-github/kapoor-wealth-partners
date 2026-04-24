import { useState, useCallback } from 'react';
import { fetchFolderContents } from '../api/driveApi';


// Manages Google Drive file state and loading for a folder.
const useDrive = () => {

  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);


  // Fetches the contents of the specified Google Drive folder.
  const loadFiles = useCallback(async (folderId) => {

    try {
    
      setLoading(true);
      setError(null);
    
      // Fetch folder contents from the API
      const data = await fetchFolderContents(folderId);
    
      setFiles(data);
    
    } 
    catch (err) {
      setError(err.message);
    } 
    finally {
      setLoading(false);
    }
  
  }, []);


  return { files, loading, error, loadFiles };

};

export default useDrive;
