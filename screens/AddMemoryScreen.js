import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Image,
  Modal,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import { COLORS, SPACING, BORDER_RADIUS, TEXTS, CATEGORY_FIELDS } from '../utils/constants';
import { saveMemory, getCustomCategories, updateMemory } from '../storage/memoryStorage';

const AddMemoryScreen = ({ navigation, route }) => {
  const { selectedCategories, editingMemory } = route.params || { selectedCategories: [], editingMemory: null };
  
  // Form state
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(new Date());
  const [notes, setNotes] = useState('');
  const [image, setImage] = useState(null);
  const [additionalEntries, setAdditionalEntries] = useState([]);
  
  // UI state
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showAddEntryModal, setShowAddEntryModal] = useState(false);
  const [newEntryTitle, setNewEntryTitle] = useState('');
  const [newEntryType, setNewEntryType] = useState('text');
  const [allCategories, setAllCategories] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadCustomCategories();
    
    if (editingMemory) {
      // Load existing memory data for editing
      loadMemoryForEditing();
    } else if (selectedCategories && selectedCategories.length > 0) {
      // Auto-add suggested fields based on selected categories
      addSuggestedFields();
    }
  }, [selectedCategories, editingMemory]);

  const loadCustomCategories = async () => {
    try {
      const customCategories = await getCustomCategories();
      setAllCategories(customCategories);
    } catch (error) {
      console.error('Error loading custom categories:', error);
    }
  };

  const loadMemoryForEditing = () => {
    setTitle(editingMemory.title || '');
    setDate(new Date(editingMemory.date) || new Date());
    setNotes(editingMemory.notes || '');
    setImage(editingMemory.image || null);
    setAdditionalEntries(editingMemory.additionalEntries || []);
  };

  const addSuggestedFields = () => {
    const suggestedFields = [];
    
    if (!selectedCategories || selectedCategories.length === 0) {
      return;
    }
    
    selectedCategories.forEach(category => {
      const categoryFields = CATEGORY_FIELDS[category.value] || CATEGORY_FIELDS.default;
      categoryFields.forEach(field => {
        // Check if field is already added
        const exists = suggestedFields.some(f => f.value === field.value);
        if (!exists) {
          suggestedFields.push({
            ...field,
            content: '',
            category: category.value,
          });
        }
      });
    });
    
    setAdditionalEntries(suggestedFields);
  };

  const clearForm = () => {
    setTitle('');
    setDate(new Date());
    setNotes('');
    setImage(null);
    setAdditionalEntries([]);
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (status !== 'granted') {
      Alert.alert('Permiso requerido', TEXTS.permissionNeeded);
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaType.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  const removeImage = () => {
    setImage(null);
  };

  const handleDateChange = (event, selectedDate) => {
    setShowDatePicker(false);
    if (selectedDate) {
      // Prevent future dates
      const now = new Date();
      if (selectedDate > now) {
        Alert.alert('Fecha inválida', 'No puedes seleccionar una fecha futura.');
        return;
      }
      setDate(selectedDate);
    }
  };

  const addCustomEntry = () => {
    if (newEntryTitle.trim()) {
      const newEntry = {
        label: newEntryTitle.trim(),
        value: `custom_${Date.now()}`,
        type: newEntryType,
        content: '',
        isCustom: true,
      };
      setAdditionalEntries([...additionalEntries, newEntry]);
      setNewEntryTitle('');
      setNewEntryType('text');
      setShowAddEntryModal(false);
    }
  };

  const removeEntry = (index) => {
    const updatedEntries = additionalEntries.filter((_, i) => i !== index);
    setAdditionalEntries(updatedEntries);
  };

  const updateEntryContent = (index, content) => {
    const updatedEntries = [...additionalEntries];
    updatedEntries[index].content = content;
    setAdditionalEntries(updatedEntries);
  };

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert('Título requerido', TEXTS.titleRequired);
      return;
    }

    setLoading(true);
    try {
      const memory = {
        title: title.trim(),
        date: date.toISOString(),
        notes: notes.trim(),
        image,
        category: (selectedCategories && selectedCategories[0]?.value) || editingMemory?.category || 'other',
        categories: (selectedCategories && selectedCategories.map(cat => cat.value)) || editingMemory?.categories || [],
        additionalEntries: additionalEntries.filter(entry => entry.content.trim()),
      };

      if (editingMemory) {
        // Update existing memory
        await updateMemory(editingMemory.id, memory);
        Alert.alert('Éxito', 'Recuerdo actualizado exitosamente', [
          { text: 'OK', onPress: () => {
            // Navigate back to Timeline stack
            navigation.navigate('Timeline');
          }}
        ]);
      } else {
        // Save new memory
        await saveMemory(memory);
        Alert.alert('Éxito', TEXTS.memorySaved, [
          { 
            text: 'OK', 
            onPress: () => {
              clearForm();
              // Navigate back to category selection for new memory
              navigation.navigate('CategorySelection');
            }
          }
        ]);
      }
    } catch (error) {
      Alert.alert('Error', TEXTS.errorSaving);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    const hasContent = title.trim() || notes.trim() || image || additionalEntries.some(entry => entry.content.trim());
    
    if (hasContent) {
      Alert.alert(
        'Cancelar',
        '¿Estás seguro de que quieres cancelar? Se perderán todos los datos ingresados.',
        [
          { text: 'Mantener', style: 'cancel' },
          { text: 'Cancelar', onPress: () => {
            if (editingMemory) {
              // If editing, go back to Timeline stack
              navigation.navigate('Timeline');
            } else {
              // If adding new memory, go back normally
              navigation.goBack();
            }
          }}
        ]
      );
    } else {
      if (editingMemory) {
        // If editing, go back to Timeline stack
        navigation.navigate('Timeline');
      } else {
        // If adding new memory, go back normally
        navigation.goBack();
      }
    }
  };

  const formatDate = (date) => {
    return date.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const renderEntryField = (entry, index) => {
    return (
      <View key={entry.value} style={styles.entryContainer}>
        <View style={styles.entryHeader}>
          <Text style={styles.entryLabel}>{entry.label}</Text>
          <TouchableOpacity
            style={styles.removeEntryButton}
            onPress={() => removeEntry(index)}
          >
            <Text style={styles.removeEntryText}>×</Text>
          </TouchableOpacity>
        </View>
        
        {entry.type === 'text' && (
          <TextInput
            style={styles.entryInput}
            value={entry.content}
            onChangeText={(text) => updateEntryContent(index, text)}
            placeholder={`Ingresa ${entry.label.toLowerCase()}`}
            placeholderTextColor={COLORS.textSecondary}
            multiline={entry.label.toLowerCase().includes('notas')}
            numberOfLines={entry.label.toLowerCase().includes('notas') ? 3 : 1}
          />
        )}
        
        {entry.type === 'number' && (
          <TextInput
            style={styles.entryInput}
            value={entry.content}
            onChangeText={(text) => updateEntryContent(index, text)}
            placeholder={`Ingresa ${entry.label.toLowerCase()}`}
            placeholderTextColor={COLORS.textSecondary}
            keyboardType="numeric"
          />
        )}
        
        {entry.type === 'date' && (
          <TouchableOpacity
            style={styles.dateButton}
            onPress={() => {
              setShowDatePicker(true);
              // Store which entry we're updating
              // setCurrentDateEntryIndex(index); // This state variable is not defined in the new code
            }}
          >
            <Text style={styles.dateButtonText}>
              {entry.content ? formatDate(new Date(entry.content)) : `Seleccionar ${entry.label.toLowerCase()}`}
            </Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.cancelButton} onPress={handleCancel}>
          <Text style={styles.cancelButtonText}>{TEXTS.cancelButton}</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {editingMemory ? 'Editar Recuerdo' : TEXTS.addMemoryTitle}
        </Text>
        <TouchableOpacity
          style={[styles.saveButton, loading && styles.saveButtonDisabled]}
          onPress={handleSave}
          disabled={loading}
        >
          <Text style={styles.saveButtonText}>
            {loading ? 'Guardando...' : (editingMemory ? 'Actualizar' : TEXTS.saveButton)}
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Selected Categories Display */}
        {selectedCategories && selectedCategories.length > 0 && (
          <View style={styles.categoriesContainer}>
            <Text style={styles.sectionTitle}>Categorías:</Text>
            <View style={styles.categoriesList}>
              {selectedCategories.map((category, index) => (
                <View key={category.value} style={styles.categoryTag}>
                  <Text style={styles.categoryTagText}>{category.label}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Title Field */}
        <View style={styles.fieldContainer}>
          <Text style={styles.fieldLabel}>{TEXTS.titleLabel}</Text>
          <TextInput
            style={styles.titleInput}
            value={title}
            onChangeText={setTitle}
            placeholder={TEXTS.titlePlaceholder}
            placeholderTextColor={COLORS.textSecondary}
          />
        </View>

        {/* Date Field */}
        <View style={styles.fieldContainer}>
          <Text style={styles.fieldLabel}>{TEXTS.dateLabel}</Text>
          <TouchableOpacity
            style={styles.dateButton}
            onPress={() => setShowDatePicker(true)}
          >
            <Text style={styles.dateButtonText}>{formatDate(date)}</Text>
          </TouchableOpacity>
        </View>

        {/* Notes Field */}
        <View style={styles.fieldContainer}>
          <Text style={styles.fieldLabel}>{TEXTS.notesLabel}</Text>
          <TextInput
            style={styles.notesInput}
            value={notes}
            onChangeText={setNotes}
            placeholder={TEXTS.notesPlaceholder}
            placeholderTextColor={COLORS.textSecondary}
            multiline
            numberOfLines={4}
          />
        </View>

        {/* Image Field */}
        <View style={styles.fieldContainer}>
          <Text style={styles.fieldLabel}>{TEXTS.imageLabel}</Text>
          {image ? (
            <View style={styles.imageContainer}>
              <Image source={{ uri: image }} style={styles.image} />
              <View style={styles.imageButtons}>
                <TouchableOpacity style={styles.imageButton} onPress={pickImage}>
                  <Text style={styles.imageButtonText}>{TEXTS.changeImageButton}</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.imageButton} onPress={removeImage}>
                  <Text style={styles.imageButtonText}>{TEXTS.removeImageButton}</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <TouchableOpacity style={styles.imageButton} onPress={pickImage}>
              <Text style={styles.imageButtonText}>{TEXTS.pickImageButton}</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Additional Entries */}
        {additionalEntries.length > 0 && (
          <View style={styles.fieldContainer}>
            <Text style={styles.sectionTitle}>Campos Adicionales:</Text>
            {additionalEntries.map((entry, index) => renderEntryField(entry, index))}
          </View>
        )}

        {/* Add Custom Entry Button */}
        <TouchableOpacity
          style={styles.addEntryButton}
          onPress={() => setShowAddEntryModal(true)}
        >
          <Text style={styles.addEntryButtonText}>+ {TEXTS.addEntryButton}</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Date Picker Modal */}
      {showDatePicker && (
        <DateTimePicker
          value={date}
          mode="date"
          display="default"
          onChange={handleDateChange}
          maximumDate={new Date()}
        />
      )}

      {/* Add Entry Modal */}
      <Modal
        visible={showAddEntryModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowAddEntryModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Agregar Campo Personalizado</Text>
              <TouchableOpacity
                style={styles.closeModalButton}
                onPress={() => setShowAddEntryModal(false)}
              >
                <Text style={styles.closeModalText}>×</Text>
              </TouchableOpacity>
            </View>
            
            <View style={styles.modalBody}>
              <TextInput
                style={styles.modalInput}
                value={newEntryTitle}
                onChangeText={setNewEntryTitle}
                placeholder="Nombre del campo"
                placeholderTextColor={COLORS.textSecondary}
              />
              
              <View style={styles.typeSelector}>
                <Text style={styles.typeLabel}>Tipo de campo:</Text>
                <View style={styles.typeButtons}>
                  <TouchableOpacity
                    style={[
                      styles.typeButton,
                      newEntryType === 'text' && styles.typeButtonSelected
                    ]}
                    onPress={() => setNewEntryType('text')}
                  >
                    <Text style={[
                      styles.typeButtonText,
                      newEntryType === 'text' && styles.typeButtonTextSelected
                    ]}>Texto</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      styles.typeButton,
                      newEntryType === 'number' && styles.typeButtonSelected
                    ]}
                    onPress={() => setNewEntryType('number')}
                  >
                    <Text style={[
                      styles.typeButtonText,
                      newEntryType === 'number' && styles.typeButtonTextSelected
                    ]}>Número</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      styles.typeButton,
                      newEntryType === 'date' && styles.typeButtonSelected
                    ]}
                    onPress={() => setNewEntryType('date')}
                  >
                    <Text style={[
                      styles.typeButtonText,
                      newEntryType === 'date' && styles.typeButtonTextSelected
                    ]}>Fecha</Text>
                  </TouchableOpacity>
                </View>
              </View>
              
              <TouchableOpacity
                style={styles.modalButton}
                onPress={addCustomEntry}
              >
                <Text style={styles.modalButtonText}>Agregar Campo</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
    flex: 1,
    textAlign: 'center',
  },
  cancelButton: {
    padding: SPACING.sm,
  },
  cancelButtonText: {
    color: COLORS.error,
    fontSize: 16,
    fontWeight: '600',
  },
  saveButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.lg,
    borderRadius: BORDER_RADIUS.md,
  },
  saveButtonDisabled: {
    backgroundColor: COLORS.border,
  },
  saveButtonText: {
    color: COLORS.surface,
    fontSize: 16,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: SPACING.lg,
  },
  categoriesContainer: {
    marginBottom: SPACING.lg,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  categoriesList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  categoryTag: {
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    marginRight: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  categoryTagText: {
    color: COLORS.surface,
    fontSize: 14,
    fontWeight: '600',
  },
  fieldContainer: {
    marginBottom: SPACING.lg,
  },
  fieldLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  titleInput: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    fontSize: 16,
    color: COLORS.text,
  },
  dateButton: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
  },
  dateButtonText: {
    fontSize: 16,
    color: COLORS.text,
  },
  notesInput: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    fontSize: 16,
    color: COLORS.text,
    textAlignVertical: 'top',
    minHeight: 100,
  },
  imageButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
  },
  imageButtonText: {
    color: COLORS.surface,
    fontSize: 16,
    fontWeight: '600',
  },
  imageContainer: {
    alignItems: 'center',
  },
  image: {
    width: 200,
    height: 150,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: SPACING.md,
  },
  imageButtons: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  entryContainer: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  entryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  entryLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  removeEntryButton: {
    backgroundColor: COLORS.error,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeEntryText: {
    color: COLORS.surface,
    fontSize: 16,
    fontWeight: 'bold',
  },
  entryInput: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.sm,
    padding: SPACING.sm,
    fontSize: 14,
    color: COLORS.text,
  },
  addEntryButton: {
    backgroundColor: COLORS.secondary,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
    marginTop: SPACING.lg,
  },
  addEntryButtonText: {
    color: COLORS.surface,
    fontSize: 16,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    width: '85%',
    maxHeight: '75%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
    flex: 1,
  },
  closeModalButton: {
    backgroundColor: COLORS.error,
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeModalText: {
    color: COLORS.surface,
    fontSize: 18,
    fontWeight: 'bold',
  },
  modalBody: {
    padding: SPACING.lg,
  },
  modalInput: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    fontSize: 16,
    color: COLORS.text,
    marginBottom: SPACING.lg,
  },
  typeSelector: {
    marginBottom: SPACING.lg,
  },
  typeLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  typeButtons: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  typeButton: {
    flex: 1,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    alignItems: 'center',
  },
  typeButtonSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  typeButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  typeButtonTextSelected: {
    color: COLORS.surface,
  },
  modalButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
  },
  modalButtonText: {
    color: COLORS.surface,
    fontSize: 16,
    fontWeight: '600',
  },
});

export default AddMemoryScreen; 