import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, TextInput, TouchableOpacity, FlatList, Text, Keyboard } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../../context/ThemeContext';
import { getSearchBarStyles } from '../../../styles/SearchBarStyles';

export default function SearchBar({ searchFiles, onSelectResult, onSubmitQuery }) {
  const { colors } = useTheme();
  const styles = useMemo(() => getSearchBarStyles(colors), [colors]);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const requestIdRef = useRef(0);
  const cacheRef = useRef(new Map());

  useEffect(() => {
    let isCancelled = false;
    const trimmed = query.trim();

    if (!trimmed || !isFocused) {
      setResults([]);
      setShowDropdown(false);
      return () => {};
    }

    setShowDropdown(true);

    const cached = cacheRef.current.get(trimmed);
    if (cached) {
      setResults(cached);
    }

    const delayDebounceFn = setTimeout(async () => {
      const currentRequestId = ++requestIdRef.current;
      const data = await searchFiles(trimmed);
      if (isCancelled || currentRequestId !== requestIdRef.current) return;
      const validResults = Array.isArray(data) ? data.filter(f => !f.trashed && !f.isDeleted) : [];
      cacheRef.current.set(trimmed, validResults);
      setResults(validResults);
    }, 50);

    return () => {
      isCancelled = true;
      clearTimeout(delayDebounceFn);
    };
  }, [query, isFocused, searchFiles]);

  const handleSelect = (item) => {
    setShowDropdown(false);
    setQuery('');
    setIsFocused(false);
    Keyboard.dismiss();
    onSelectResult(item);
  };

  return (
    <View style={styles.searchWrapper}>
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color={colors.textSecondary} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search in SUPER drive"
          placeholderTextColor={colors.placeholder}
          value={query}
          onChangeText={setQuery}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          onSubmitEditing={() => {
            setShowDropdown(false);
            if (query.trim() && onSubmitQuery) {
              onSubmitQuery(query.trim());
            }
            setQuery('');
            setIsFocused(false);
          }}
        />
      </View>

      {showDropdown && results.length > 0 && (
        <View style={styles.dropdownContainer}>
          <FlatList
            data={results}
            keyExtractor={(item) => (item.id || item._id).toString()}
            keyboardShouldPersistTaps="handled"
            renderItem={({ item }) => (
              <TouchableOpacity style={styles.dropdownItem} onPress={() => handleSelect(item)}>
                <Text style={styles.dropdownText} numberOfLines={1}>{item.name}</Text>
              </TouchableOpacity>
            )}
          />
        </View>
      )}
    </View>
  );
}
