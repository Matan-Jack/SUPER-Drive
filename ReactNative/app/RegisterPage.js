import React, { useState, useMemo } from 'react';
import {
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  Alert,
  Platform,
  KeyboardAvoidingView,
  ActivityIndicator
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import ConfettiCannon from 'react-native-confetti-cannon';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { getRegisterStyles } from '../styles/RegisterPageStyles';
import { API_BASE } from '@/config/api';
import { useTheme } from '../context/ThemeContext';
import ThemeToggle from '../components/ThemeToggle';

/**
 * ===========================
 * Constants aligned with backend
 * ===========================
 */

const usernameRe = /^[A-Za-z][A-Za-z0-9_]*$/;
const passwordRe = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[^\s]+$/;
const nameRe = /^[\p{L}][\p{L}\p{M} '’-]*[\p{L}]$/u;

const dataUrlRe = /^data:(image\/(png|jpeg|jpg|gif|webp));base64,(.+)$/i;
const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // 2MB
const MAX_JSON_PAYLOAD_BYTES = 4 * 1024 * 1024; // 4MB

/**
 * Helper functions
 */
function utf8BytesLength(str) {
  if (typeof TextEncoder !== 'undefined') {
    return new TextEncoder().encode(str).length;
  }
  return encodeURI(str).split(/%..|./).length - 1;
}

function estimateDecodedBytesFromBase64(base64) {
  if (!base64) return 0;
  const cleaned = base64.replace(/\s/g, "");
  const padding = cleaned.endsWith("==") ? 2 : cleaned.endsWith("=") ? 1 : 0;
  return Math.floor((cleaned.length * 3) / 4) - padding;
}

function validateImageDataUrl(dataUrl) {
  const t = (dataUrl || "").trim();
  if (!t) return "Image is required.";
  
  const m = t.match(dataUrlRe);
  if (!m) {
    return "Invalid image format.";
  }

  const base64 = m[3];
  const decodedBytes = estimateDecodedBytesFromBase64(base64);

  if (!decodedBytes || decodedBytes <= 0) return "Invalid image: empty data.";
  if (decodedBytes > MAX_IMAGE_BYTES) return "Invalid image: file too large (max 2MB).";

  return "";
}

export default function RegisterPage() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { theme, colors } = useTheme();
  const styles = useMemo(() => getRegisterStyles(colors), [colors]);
  // State
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");
  const [displayName, setDisplayName] = useState("");
  
  const [imageDataUrl, setImageDataUrl] = useState("");
  const [imageFileName, setImageFileName] = useState("No file chosen");

  // Errors
  const [usernameErr, setUsernameErr] = useState("");
  const [passwordErr, setPasswordErr] = useState("");
  const [password2Err, setPassword2Err] = useState("");
  const [nameErr, setNameErr] = useState("");
  const [imageErr, setImageErr] = useState("");
  const [serverErr, setServerErr] = useState("");

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  // ===========================
  // Validators
  // ===========================
  function validateUsername(v) {
    const t = v.trim();
    if (!t) return "Username is required.";
    if (t.length < 3 || t.length > 20) return "Must be 3-20 characters.";
    if (!usernameRe.test(t)) return "Letters, numbers, underscores only.";
    return "";
  }

  function validatePassword(v) {
    if (!v) return "Password is required.";
    if (v.length < 8 || v.length > 64) return "Must be 8-64 characters.";
    if (!passwordRe.test(v)) return "Need Upper, Lower, Digit, no spaces.";
    return "";
  }

  function validatePassword2(v, p1) {
    if (!v) return "Confirmation required.";
    if (v !== p1) return "Passwords do not match.";
    return "";
  }

  function validateName(v) {
    const t = v.trim();
    if (!t) return "Display name is required.";
    if (t.length < 2 || t.length > 50) return "Must be 2-50 characters.";
    if (!nameRe.test(t)) return "Invalid characters in name.";
    return "";
  }

  // ===========================
  // Handlers
  // ===========================
  
  const processImageResult = (result) => {
    if (!result.canceled && result.assets && result.assets.length > 0) {
      const asset = result.assets[0];
      
      // Check size (approximate from base64 or file size if available)
      if (asset.fileSize && asset.fileSize > MAX_IMAGE_BYTES) {
        setImageErr("File too large (max 2MB).");
        return;
      }

      // Construct Data URL
      const mimeType = asset.mimeType || 'image/jpeg';
      const dataUrl = `data:${mimeType};base64,${asset.base64}`;

      const err = validateImageDataUrl(dataUrl);
      if (err) {
        setImageErr(err);
        return;
      }

      setImageDataUrl(dataUrl);
      // Extract filename from uri
      const uriParts = asset.uri.split('/');
      setImageFileName(uriParts[uriParts.length - 1]);
    }
  };
const openCamera = async () => {
    const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
    if (permissionResult.granted === false) {
      Alert.alert("Permission Required", "You need to allow access to the camera to take a photo.");
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
      base64: true,
    });

    processImageResult(result);
  };

  const openGallery = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (permissionResult.granted === false) {
      Alert.alert("Permission Required", "You need to allow access to photos to upload an avatar.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
      base64: true,
    });

    processImageResult(result);
  };

  const pickImage = () => {
    setImageErr("");
    setServerErr("");

    Alert.alert(
      "Select Image",
      "Choose source",
      [
        { text: "Camera", onPress: openCamera },
        { text: "Gallery", onPress: openGallery },
        { text: "Cancel", style: "cancel" }
      ]
    );
  };

  const openCamera = async () => {
    const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
    if (permissionResult.granted === false) {
      Alert.alert("Permission Required", "You need to allow access to the camera to take a photo.");
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
      base64: true,
    });

    processImageResult(result);
  };

  const openGallery = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (permissionResult.granted === false) {
      Alert.alert("Permission Required", "You need to allow access to photos to upload an avatar.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
      base64: true,
    });

    processImageResult(result);
  };

  const pickImage = () => {
    setImageErr("");
    setServerErr("");

    Alert.alert(
      "Select Image",
      "Choose source",
      [
        { text: "Camera", onPress: openCamera },
        { text: "Gallery", onPress: openGallery },
        { text: "Cancel", style: "cancel" }
      ]
    );
  };

  const onSubmit = async () => {
    setServerErr("");
    
    const uErr = validateUsername(username);
    const pErr = validatePassword(password);
    const p2Err = validatePassword2(password2, password);
    const nErr = validateName(displayName);
    const iErr = validateImageDataUrl(imageDataUrl);

    setUsernameErr(uErr);
    setPasswordErr(pErr);
    setPassword2Err(p2Err);
    setNameErr(nErr);
    setImageErr(iErr);

    if (uErr || pErr || p2Err || nErr || iErr) return;

    const payload = {
      username: username.trim(),
      password,
      name: displayName.trim(),
      image: imageDataUrl.trim(),
    };

    // Payload size check
    const jsonStr = JSON.stringify(payload);
    if (utf8BytesLength(jsonStr) > MAX_JSON_PAYLOAD_BYTES) {
      setImageErr("Upload too large. Choose a smaller image.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/users`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: jsonStr,
      });

      let data;
      try {
        data = await res.json();
      } catch (e) {
        data = null;
      }

      if (res.status === 201) {
        setSuccess(true);
        setTimeout(() => router.replace('/LoginPage'), 2000);
      } else {
        const errorMsg = data?.error || "Registration failed.";
        const lowerMsg = errorMsg.toLowerCase();
        
        if (lowerMsg.includes("username")) setUsernameErr(errorMsg);
        else if (lowerMsg.includes("password")) setPasswordErr(errorMsg);
        else if (lowerMsg.includes("image") || lowerMsg.includes("large")) setImageErr(errorMsg);
        else if (lowerMsg.includes("name")) setNameErr(errorMsg);
        else setServerErr(errorMsg);
      }
    } catch (err) {
      setServerErr("Network error: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const formValid = useMemo(() => {
    return (
      username && !validateUsername(username) &&
      password && !validatePassword(password) &&
      password2 && !validatePassword2(password2, password) &&
      displayName && !validateName(displayName) &&
      imageDataUrl && !validateImageDataUrl(imageDataUrl)
    );
  }, [username, password, password2, displayName, imageDataUrl]);

  if (success) {
    return (
      <View style={[
        styles.container, 
        { 
          paddingTop: insets.top,
          paddingBottom: insets.bottom 
        }
      ]}>
        <ThemeToggle />
        <ConfettiCannon count={200} origin={{x: -10, y: 0}} fadeOut={true} />
        <View style={[styles.scrollContent, { alignItems: 'center' }]}>
          <View style={styles.card}>
            <Text style={styles.title}>Congratulations!</Text>
            <Text style={styles.subtitle}>Your registration was successful.</Text>
            <Text style={{ textAlign: 'center', marginTop: 10, color: colors.primary }}>Redirecting to login...</Text>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={[
      styles.container, 
      { 
        paddingTop: insets.top,
        paddingBottom: insets.bottom 
      }
    ]}>
      <ThemeToggle />
      <KeyboardAvoidingView 
        behavior={Platform.OS === "ios" ? "padding" : "height"} 
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.card}>
            <View style={{ width: 120, height: 40, alignSelf: 'flex-start', marginBottom: 10 }}>
              <Image 
                source={require('../assets/images/logo-dark.png')} 
                style={[
                  styles.logo, 
                  { position: 'absolute', opacity: theme === 'dark' ? 1 : 0, marginBottom: 0 }
                ]} 
              />
              <Image 
                source={require('../assets/images/logo-white.png')} 
                style={[
                  styles.logo, 
                  { position: 'absolute', opacity: theme === 'light' ? 1 : 0, marginBottom: 0 }
                ]} 
              />
            </View>
            <Text style={styles.title}>Create Account</Text>
            <Text style={styles.subtitle}>Register to SUPER Drive</Text>

            {serverErr ? <Text style={styles.errorBanner}>{serverErr}</Text> : null}

            {/* Username */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Username</Text>
              <TextInput
                style={[styles.input, usernameErr ? styles.inputError : null]}
                placeholderTextColor={colors.placeholder}
                value={username}
                onChangeText={(t) => { setUsername(t); setUsernameErr(validateUsername(t)); }}
                placeholder="Enter username"
                autoCapitalize="none"
              />
              {usernameErr ? <Text style={styles.errorText}>{usernameErr}</Text> : null}
              <Text style={styles.helperText}>
                Must be 3-20 characters, start with a letter, and contain only letters, numbers, or underscores.
              </Text>
            </View>

            {/* Password */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Password</Text>
              <TextInput
                style={[styles.input, passwordErr ? styles.inputError : null]}
                placeholderTextColor={colors.placeholder}
                value={password}
                onChangeText={(t) => { setPassword(t); setPasswordErr(validatePassword(t)); }}
                placeholder="Enter password"
                secureTextEntry
              />
              {passwordErr ? <Text style={styles.errorText}>{passwordErr}</Text> : null}
              <Text style={styles.helperText}>
                Must be 8-64 characters, include Upper, Lower, Digit, and no spaces.
              </Text>
            </View>

            {/* Confirm Password */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Confirm Password</Text>
              <TextInput
                style={[styles.input, password2Err ? styles.inputError : null]}
                placeholderTextColor={colors.placeholder}
                value={password2}
                onChangeText={(t) => { setPassword2(t); setPassword2Err(validatePassword2(t, password)); }}
                placeholder="Repeat password"
                secureTextEntry
              />
              {password2Err ? <Text style={styles.errorText}>{password2Err}</Text> : null}
            </View>

            {/* Display Name */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Display Name</Text>
              <TextInput
                style={[styles.input, nameErr ? styles.inputError : null]}
                placeholderTextColor={colors.placeholder}
                value={displayName}
                onChangeText={(t) => { setDisplayName(t); setNameErr(validateName(t)); }}
                placeholder="Your name"
              />
              {nameErr ? <Text style={styles.errorText}>{nameErr}</Text> : null}
            </View>

            {/* Image Picker */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Profile Image</Text>
              <TouchableOpacity onPress={pickImage} style={styles.fileBtn}>
                <Text style={styles.fileBtnText}>Choose Image</Text>
              </TouchableOpacity>
              <Text style={styles.fileName}>{imageFileName}</Text>
              
              {imageDataUrl ? (
                <Image source={{ uri: imageDataUrl }} style={styles.previewImage} />
              ) : null}
              {imageErr ? <Text style={styles.errorText}>{imageErr}</Text> : null}
            </View>

            {/* Submit Button */}
            <TouchableOpacity 
              style={[styles.submitBtn, (!formValid || loading) && styles.submitBtnDisabled]} 
              onPress={onSubmit}
              disabled={!formValid || loading}
            >
              {loading ? (
                <ActivityIndicator color={colors.white} />
              ) : (
                <Text style={styles.submitBtnText}>Register</Text>
              )}
            </TouchableOpacity>

            {!formValid ? <Text style={styles.hint}>Fill all fields correctly to enable registration.</Text> : null}

            <TouchableOpacity onPress={() => router.replace('/LoginPage')}>
              <Text style={styles.linkText}>
                Already have an account? <Text style={styles.linkHighlight}>Sign in</Text>
              </Text>
            </TouchableOpacity>

          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
