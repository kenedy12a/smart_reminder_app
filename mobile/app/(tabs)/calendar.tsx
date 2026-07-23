import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useTranslation } from 'react-i18next';
import * as db from '../../src/db/operations';
import { colors, spacing, typography } from '../../src/theme/tokens';
import { formatCurrency, formatDate } from '../../src/utils/helpers';
import type { Debt } from '../../src/utils/types';

export default function CalendarScreen() {
  const [debts, setDebts] = useState<Debt[]>([]);
  const [month, setMonth] = useState(new Date());
  const { t } = useTranslation();

  useFocusEffect(
    useCallback(() => {
      db.getDebts().then(setDebts);
    }, [])
  );

  const year = month.getFullYear();
  const monthIdx = month.getMonth();
  const daysInMonth = new Date(year, monthIdx + 1, 0).getDate();
  const firstDay = new Date(year, monthIdx, 1).getDay();

  const eventsByDay: Record<number, Debt[]> = {};
  debts.forEach((d) => {
    const due = new Date(d.dueDate);
    if (due.getFullYear() === year && due.getMonth() === monthIdx) {
      const day = due.getDate();
      if (!eventsByDay[day]) eventsByDay[day] = [];
      eventsByDay[day].push(d);
    }
  });

  const prevMonth = () => setMonth(new Date(year, monthIdx - 1, 1));
  const nextMonth = () => setMonth(new Date(year, monthIdx + 1, 1));

  const monthName = month.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={prevMonth}><Text style={styles.nav}>‹</Text></TouchableOpacity>
        <Text style={styles.monthTitle}>{monthName}</Text>
        <TouchableOpacity onPress={nextMonth}><Text style={styles.nav}>›</Text></TouchableOpacity>
      </View>

      <View style={styles.weekdays}>
        {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
          <Text key={d} style={styles.weekday}>{d}</Text>
        ))}
      </View>

      <View style={styles.grid}>
        {Array.from({ length: firstDay }).map((_, i) => (
          <View key={`empty-${i}`} style={styles.dayCell} />
        ))}
        {Array.from({ length: daysInMonth }).map((_, i) => {
          const day = i + 1;
          const events = eventsByDay[day] || [];
          const hasOverdue = events.some((e) => e.status === 'overdue');
          return (
            <View key={day} style={[styles.dayCell, events.length > 0 && styles.hasEvent]}>
              <Text style={[styles.dayNum, hasOverdue && styles.overdueDay]}>{day}</Text>
              {events.length > 0 && <View style={[styles.dot, hasOverdue && styles.overdueDot]} />}
            </View>
          );
        })}
      </View>

      <View style={styles.events}>
        <Text style={styles.sectionTitle}>{t('dueDate')}</Text>
        {Object.entries(eventsByDay).flatMap(([day, dayDebts]) =>
          dayDebts.map((d) => (
            <View key={d.id} style={styles.eventItem}>
              <Text style={styles.eventDay}>{day}</Text>
              <View style={styles.eventInfo}>
                <Text style={styles.eventName}>{d.personName}</Text>
                <Text style={styles.eventAmount}>{formatCurrency(d.outstandingAmount)}</Text>
              </View>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: spacing.md },
  nav: { fontSize: 28, color: colors.primary[500], paddingHorizontal: spacing.md },
  monthTitle: { ...typography.headingMd, color: colors.neutral[900] },
  weekdays: { flexDirection: 'row', paddingHorizontal: spacing.sm },
  weekday: { flex: 1, textAlign: 'center', fontSize: 12, color: colors.neutral[600], fontWeight: '600' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', padding: spacing.sm },
  dayCell: { width: '14.28%', aspectRatio: 1, alignItems: 'center', justifyContent: 'center' },
  hasEvent: { backgroundColor: colors.primary[50], borderRadius: 8 },
  dayNum: { fontSize: 14, color: colors.neutral[900] },
  overdueDay: { color: colors.error[500], fontWeight: '700' },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.primary[500], marginTop: 2 },
  overdueDot: { backgroundColor: colors.error[500] },
  events: { padding: spacing.md },
  sectionTitle: { ...typography.headingMd, marginBottom: spacing.md },
  eventItem: { flexDirection: 'row', backgroundColor: colors.surface, padding: spacing.md, borderRadius: 8, marginBottom: spacing.sm, gap: spacing.md },
  eventDay: { fontSize: 20, fontWeight: '700', color: colors.primary[500], width: 32 },
  eventInfo: { flex: 1 },
  eventName: { fontSize: 16, fontWeight: '600', color: colors.neutral[900] },
  eventAmount: { fontSize: 14, color: colors.neutral[600] },
});
