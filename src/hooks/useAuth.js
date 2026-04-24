import { useEffect, useState } from 'react';
import { configureGoogleSignIn, getCurrentUser, signIn, signOut } from '../api/googleAuth';
import { clearToken, saveToken, saveFolderId, getSavedFolderId, clearFolderId } from '../utils/storage';
import { getOrCreateAppFolder } from '../api/driveApi';


// Manages Google authentication state and Drive folder setup for the app.
const useAuth = () => {
 
  const [user, setUser] = useState(null);
  const [folderId, setFolderId] = useState(null);
  const [loading, setLoading] = useState(true);


  // Configure Google Sign-In and load the current user and their Drive folder state.
  useEffect(() => {
  
    configureGoogleSignIn();
    loadUser();
  
  }, []);

  
  // Loads the current signed-in user and restores their Drive folder state.
  const loadUser = async () => {
    
    try {

      const existing = await getCurrentUser();

      if (existing) {

        setUser(existing.userInfo);
      
        // Restore saved folder ID for this session
        const savedFolderId = await getSavedFolderId();
      
        if (savedFolderId) {
          setFolderId(savedFolderId);
        }
        else {

          // Token exists but folder ID missing — re-resolve it
          const id = await getOrCreateAppFolder();
          await saveFolderId(id);
          setFolderId(id);
        
        }
      
      }
    
    } 
    catch (error) {
      console.error('loadUser error:', error);
    }
    finally {
      setLoading(false);
    }

  };

  
  // Signs in the user and initializes their app folder in Google Drive.
  const login = async () => {
    const { userInfo, tokens } = await signIn();
    await saveToken(tokens.accessToken);

    // Get or create the Drive folder for this user
    const id = await getOrCreateAppFolder();
    await saveFolderId(id);

    setFolderId(id);
    setUser(userInfo);
    return userInfo;
  };

  
  // Signs out the user and clears saved authentication and folder data.
  const logout = async () => {
    try {
      await signOut();
      await clearToken();
      await clearFolderId(); // clear folder ID on logout
      setUser(null);
      setFolderId(null);
    } catch (error) {
      console.error('Logout failed', error);
      throw error;
    }
  };


  return { user, folderId, loading, login, logout, refreshUser: loadUser };

};

export default useAuth;
