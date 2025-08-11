import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS, CATEGORIES } from '../utils/constants';
import { getMemories, getCustomCategories } from '../storage/memoryStorage';

const SummaryScreen = ({ navigation }) => {
  const [memories, setMemories] = useState([]);
  const [allCategories, setAllCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fadeAnim] = useState(new Animated.Value(0));

  useEffect(() => {
    loadData();
    
    const unsubscribe = navigation.addListener('focus', () => {
      loadData();
    });

    return unsubscribe;
  }, [navigation]);

  const loadData = async () => {
    try {
      const [loadedMemories, customCategories] = await Promise.all([
        getMemories(),
        getCustomCategories(),
      ]);
      setMemories(loadedMemories);
      setAllCategories([...CATEGORIES, ...customCategories]);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!loading) {
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }).start();
    }
  }, [loading]);

  const getCategoryLabel = (categoryValue) => {
    const category = allCategories.find(cat => cat.value === categoryValue);
    return category ? category.label : categoryValue;
  };

  const getCategoryStats = () => {
    const stats = {};
    memories.forEach(memory => {
      const category = memory.category;
      stats[category] = (stats[category] || 0) + 1;
    });
    return stats;
  };

  const getMonthlyStats = () => {
    const monthlyData = {};
    memories.forEach(memory => {
      const date = new Date(memory.date);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      monthlyData[monthKey] = (monthlyData[monthKey] || 0) + 1;
    });
    
    // Sort by date and get last 6 months
    const sortedMonths = Object.keys(monthlyData).sort().slice(-6);
    return sortedMonths.map(month => ({
      month: month,
      count: monthlyData[month],
    }));
  };

  const getTopCategories = () => {
    const stats = getCategoryStats();
    return Object.entries(stats)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([category, count]) => ({
        category,
        count,
        label: getCategoryLabel(category),
      }));
  };

  const renderPieChart = () => {
    const stats = getCategoryStats();
    const total = Object.values(stats).reduce((sum, count) => sum + count, 0);
    
    if (total === 0) return null;

    const colors = [
      COLORS.primary,
      COLORS.secondary,
      '#FF6B6B',
      '#4ECDC4',
      '#45B7D1',
      '#96CEB4',
      '#FFEAA7',
      '#DDA0DD',
    ];

    return (
      <View style={styles.chartContainer}>
        <Text style={styles.chartTitle}>Distribución por Categorías</Text>
        <View style={styles.pieChartContainer}>
          <View style={styles.pieChart}>
            {Object.entries(stats).map(([category, count], index) => {
              const percentage = (count / total) * 100;
              const color = colors[index % colors.length];
              return (
                <View key={category} style={styles.pieSlice}>
                  <View style={[styles.pieSliceFill, { backgroundColor: color }]} />
                  <Text style={styles.pieSliceText}>{Math.round(percentage)}%</Text>
                </View>
              );
            })}
          </View>
        </View>
        <View style={styles.legendContainer}>
          {Object.entries(stats).map(([category, count], index) => (
            <View key={category} style={styles.legendItem}>
              <View style={[styles.legendColor, { backgroundColor: colors[index % colors.length] }]} />
              <Text style={styles.legendText}>{getCategoryLabel(category)}</Text>
              <Text style={styles.legendCount}>({count})</Text>
            </View>
          ))}
        </View>
      </View>
    );
  };

  const renderBarChart = () => {
    const monthlyData = getMonthlyStats();
    if (monthlyData.length === 0) return null;

    const maxCount = Math.max(...monthlyData.map(item => item.count));

    return (
      <View style={styles.chartContainer}>
        <Text style={styles.chartTitle}>Recuerdos por Mes</Text>
        <View style={styles.barChartContainer}>
          {monthlyData.map((item, index) => {
            const [year, month] = item.month.split('-');
            const label = `${month}/${year.slice(2)}`;
            const barHeight = (item.count / maxCount) * 150;
            
            return (
              <View key={item.month} style={styles.barItem}>
                <View style={styles.barContainer}>
                  <View 
                    style={[
                      styles.bar, 
                      { 
                        height: barHeight,
                        backgroundColor: COLORS.primary,
                      }
                    ]} 
                  />
                  <Text style={styles.barValue}>{item.count}</Text>
                </View>
                <Text style={styles.barLabel}>{label}</Text>
              </View>
            );
          })}
        </View>
      </View>
    );
  };

  const renderTopCategories = () => {
    const topCategories = getTopCategories();
    if (topCategories.length === 0) return null;

    return (
      <View style={styles.chartContainer}>
        <Text style={styles.chartTitle}>Categorías Más Populares</Text>
        {topCategories.map((item, index) => (
          <View key={item.category} style={styles.categoryRow}>
            <View style={styles.categoryRank}>
              <Text style={styles.rankNumber}>{index + 1}</Text>
            </View>
            <View style={styles.categoryInfo}>
              <Text style={styles.categoryName}>{item.label}</Text>
              <Text style={styles.categoryCount}>
                {item.count} {item.count === 1 ? 'recuerdo' : 'recuerdos'}
              </Text>
            </View>
            <View style={styles.categoryBar}>
              <View 
                style={[
                  styles.categoryBarFill, 
                  { 
                    width: `${(item.count / Math.max(...topCategories.map(c => c.count))) * 100}%`,
                    backgroundColor: [
                      COLORS.primary,
                      COLORS.secondary,
                      '#FF6B6B',
                      '#4ECDC4',
                      '#45B7D1',
                    ][index % 5],
                  }
                ]} 
              />
            </View>
          </View>
        ))}
      </View>
    );
  };

  const renderLockedState = () => (
    <View style={styles.lockedContainer}>
      <View style={styles.lockedIcon}>
        <Text style={styles.lockedIconText}>🔒</Text>
      </View>
      <Text style={styles.lockedTitle}>Resumen Bloqueado</Text>
      <Text style={styles.lockedText}>
        Necesitas al menos 10 recuerdos para desbloquear las estadísticas y gráficos.
      </Text>
      <Text style={styles.lockedProgress}>
        {memories.length}/10 recuerdos
      </Text>
      <TouchableOpacity
        style={styles.addButton}
        onPress={() => navigation.navigate('AddMemory')}
      >
        <Text style={styles.addButtonText}>Agregar Más Recuerdos</Text>
      </TouchableOpacity>
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Cargando estadísticas...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const hasEnoughMemories = memories.length >= 10;

  return (
    <SafeAreaView style={styles.container}>
      <Animated.View style={[styles.header, { opacity: fadeAnim }]}>
        <Text style={styles.headerTitle}>Resumen</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => navigation.navigate('AddMemory')}
        >
          <Text style={styles.addButtonText}>+</Text>
        </TouchableOpacity>
      </Animated.View>

      <ScrollView 
        style={styles.content}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {!hasEnoughMemories ? (
          renderLockedState()
        ) : (
          <Animated.View style={{ opacity: fadeAnim }}>
            <View style={styles.statsOverview}>
              <View style={styles.statCard}>
                <Text style={styles.statNumber}>{memories.length}</Text>
                <Text style={styles.statLabel}>Total Recuerdos</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statNumber}>
                  {Object.keys(getCategoryStats()).length}
                </Text>
                <Text style={styles.statLabel}>Categorías</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statNumber}>
                  {Math.ceil(memories.length / 30)}
                </Text>
                <Text style={styles.statLabel}>Promedio/Mes</Text>
              </View>
            </View>

            {renderPieChart()}
            {renderBarChart()}
            {renderTopCategories()}
          </Animated.View>
        )}
      </ScrollView>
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
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  addButton: {
    backgroundColor: COLORS.primary,
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButtonText: {
    color: COLORS.surface,
    fontSize: 24,
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    padding: SPACING.lg,
    paddingBottom: SPACING.xl * 2,
  },
  statsOverview: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.xl,
  },
  statCard: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    alignItems: 'center',
    flex: 1,
    marginHorizontal: SPACING.xs,
    shadowColor: COLORS.text,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statNumber: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
    textAlign: 'center',
  },
  chartContainer: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
    shadowColor: COLORS.text,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.lg,
    textAlign: 'center',
  },
  pieChartContainer: {
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  pieChart: {
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  pieSlice: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  pieSliceFill: {
    width: 80,
    height: 80,
    borderRadius: 40,
  },
  pieSliceText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  legendContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  legendColor: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: SPACING.xs,
  },
  legendText: {
    fontSize: 12,
    color: COLORS.text,
    marginRight: SPACING.xs,
  },
  legendCount: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  barChartContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    height: 200,
    paddingHorizontal: SPACING.md,
  },
  barItem: {
    alignItems: 'center',
    flex: 1,
  },
  barContainer: {
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  bar: {
    width: 20,
    borderRadius: 10,
    marginBottom: SPACING.xs,
  },
  barValue: {
    fontSize: 12,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  barLabel: {
    fontSize: 10,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  categoryRank: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  rankNumber: {
    color: COLORS.surface,
    fontSize: 14,
    fontWeight: 'bold',
  },
  categoryInfo: {
    flex: 1,
    marginRight: SPACING.md,
  },
  categoryName: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  categoryCount: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  categoryBar: {
    flex: 1,
    height: 8,
    backgroundColor: COLORS.background,
    borderRadius: 4,
    overflow: 'hidden',
  },
  categoryBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  lockedContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING.xl,
  },
  lockedIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.lg,
    shadowColor: COLORS.text,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  lockedIconText: {
    fontSize: 40,
  },
  lockedTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  lockedText: {
    fontSize: 16,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: SPACING.lg,
  },
  lockedProgress: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: SPACING.xl,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: COLORS.textSecondary,
  },
});

export default SummaryScreen; 