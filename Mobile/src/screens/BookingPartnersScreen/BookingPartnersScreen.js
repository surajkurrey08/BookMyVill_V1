import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Linking,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppTheme } from '../../context/ThemeContext';
import BrandLogo from '../../components/BrandLogo';

const SUPPORT_PHONE = '8600021234';
const WHATSAPP_NUMBER = '918600021234';
const SUPPORT_EMAIL = 'support@bookmyvilla.in';

const BRANCHES = [
  {
    id: 'lonavala',
    city: 'Lonavala Branch',
    region: 'LONAVALA & KHANDALA',
    shortAddress: 'Gold Valley, Tungarli',
    address: 'Gold Leaf Society, Gold Valley, Sector A/D, Tungarli, Villa No. A/D-34, Lonavala, Maval, Maharashtra 410403',
    mapQuery: 'Gold Leaf Society, Gold Valley Sector A/D, Tungarli, Villa A/D-34, Lonavala, Maharashtra 410403',
    hours: 'Open Daily · 9:00 AM – 8:30 PM',
    services: ['On-ground assistance', 'Group & event planning', 'Check-in support'],
    icon: 'trail-sign-outline',
  },
  {
    id: 'mahabaleshwar',
    city: 'Mahabaleshwar Branch',
    region: 'MAHABALESHWAR & PANCHGANI',
    shortAddress: 'Gulmohar City, Metgutad',
    address: 'Row Houses A-C 12, Gulmohar City, Panchgani - Mahabaleshwar Road, Post Metgutad, Mahabaleshwar, Maharashtra 412806',
    mapQuery: 'Row Houses A-C 12, Gulmohar City, Panchgani Mahabaleshwar Road, Metgutad, Maharashtra 412806',
    hours: 'Open Daily · 9:00 AM – 8:30 PM',
    services: ['Local villa walkthroughs', 'Custom stay packages', '24x7 guest desk'],
    icon: 'leaf-outline',
  },
];

const PARTNER_AREAS = [
  { name: 'Hinjewadi', zone: 'West Pune' },
  { name: 'Baner', zone: 'West Pune' },
  { name: 'Kothrud', zone: 'West-Central' },
  { name: 'Katraj', zone: 'South Pune' },
  { name: 'Shivajinagar', zone: 'Central Pune' },
  { name: 'Nigdi', zone: 'PCMC' },
  { name: 'Bhosari', zone: 'PCMC' },
  { name: 'Sangamwadi', zone: 'Central Pune' },
  { name: 'Yerwada', zone: 'East Pune' },
  { name: 'Chandan Nagar Bypass', zone: 'East Pune' },
  { name: 'Wagholi', zone: 'East Pune' },
  { name: 'Shikrapur', zone: 'Pune-Nagar Rd' },
];

export default function BookingPartnersScreen({ navigation }) {
  const { colors: COLORS, mode } = useAppTheme();
  const styles = useMemo(() => createStyles(COLORS, mode), [COLORS, mode]);
  const insets = useSafeAreaInsets();

  const [areaSearch, setAreaSearch] = useState('');
  const [selectedArea, setSelectedArea] = useState(PARTNER_AREAS[0].name);

  const filteredAreas = useMemo(() => {
    const q = areaSearch.trim().toLowerCase();
    if (!q) return PARTNER_AREAS;
    return PARTNER_AREAS.filter(
      (a) => a.name.toLowerCase().includes(q) || a.zone.toLowerCase().includes(q)
    );
  }, [areaSearch]);

  const callHelpline = () => {
    Linking.openURL(`tel:+91${SUPPORT_PHONE}`).catch(() => {
      Alert.alert('Helpline', `Please call +91 ${SUPPORT_PHONE}`);
    });
  };

  const openEmail = () => {
    Linking.openURL(`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent('BookMyVilla Booking Support')}`).catch(() => {
      Alert.alert('Email Support', `Please email ${SUPPORT_EMAIL}`);
    });
  };

  const openWhatsApp = (customText) => {
    const text = encodeURIComponent(
      customText || 'Hi BookMyVilla Support, I would like assistance with booking a luxury villa.'
    );
    Linking.openURL(`https://wa.me/${WHATSAPP_NUMBER}?text=${text}`).catch(() => {
      Alert.alert('WhatsApp Support', `Message us on WhatsApp at +91 ${SUPPORT_PHONE}`);
    });
  };

  const openMaps = (query) => {
    const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
    Linking.openURL(url).catch(() => {
      Alert.alert('Maps Unavailable', 'Could not open Google Maps on this device.');
    });
  };

  return (
    <View style={styles.container}>
      <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />

      {/* Top Header */}
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()} activeOpacity={0.8}>
          <Ionicons name="chevron-back" size={22} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <BrandLogo size={20} color={COLORS.goldLight} />
          <Text style={styles.headerSub}>LOCAL TRUST & PARTNERS</Text>
        </View>
        <View style={{ width: 32 }} />
      </View>

      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: 40 + insets.bottom }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Trust Hero Card */}
        <View style={styles.heroCard}>
          <View style={styles.eyebrowPill}>
            <Ionicons name="shield-checkmark" size={12} color={COLORS.goldPrimary} />
            <Text style={styles.eyebrowText}>VERIFIED LOCAL SUPPORT</Text>
          </View>

          <Text style={styles.heroTitle}>
            Book with a <Text style={{ color: COLORS.goldPrimary }}>trusted local team.</Text>
          </Text>
          <Text style={styles.heroDesc}>
            Visit our official branches in Lonavala and Mahabaleshwar, or connect with an authorized BookMyVilla partner across 12 Pune neighborhoods.
          </Text>

          <View style={styles.heroBtnRow}>
            <TouchableOpacity style={styles.callBtn} onPress={callHelpline} activeOpacity={0.88}>
              <Ionicons name="call" size={16} color={COLORS.actionText} />
              <Text style={styles.callBtnText}>Call +91 {SUPPORT_PHONE}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.whatsappBtn}
              onPress={() => openWhatsApp()}
              activeOpacity={0.88}
            >
              <Ionicons name="logo-whatsapp" size={17} color="#FFFFFF" />
              <Text style={styles.whatsappBtnText}>WhatsApp</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.emailRow} onPress={openEmail} activeOpacity={0.8}>
            <Ionicons name="mail-outline" size={15} color={COLORS.goldPrimary} />
            <Text style={styles.emailText}>{SUPPORT_EMAIL} · Daily 9 AM – 9 PM</Text>
          </TouchableOpacity>
        </View>

        {/* Official Hill-Station Branches */}
        <View style={styles.sectionHead}>
          <Text style={styles.sectionOverline}>VISIT AN OFFICIAL BRANCH</Text>
          <Text style={styles.sectionTitle}>Local teams in the hills</Text>
          <Text style={styles.sectionSub}>
            Walk in for curated villa recommendations, site assistance, and verified local support.
          </Text>
        </View>

        {BRANCHES.map((branch) => (
          <View key={branch.id} style={styles.branchCard}>
            <View style={styles.branchTopRow}>
              <View style={styles.branchIconBox}>
                <Ionicons name={branch.icon} size={22} color={COLORS.goldPrimary} />
              </View>
              <View style={styles.officialBadge}>
                <Ionicons name="checkmark-circle" size={12} color="#16a34a" />
                <Text style={styles.officialBadgeText}>OFFICIAL BRANCH</Text>
              </View>
            </View>

            <Text style={styles.branchRegion}>{branch.region}</Text>
            <Text style={styles.branchTitle}>{branch.city}</Text>

            <View style={styles.branchMetaRow}>
              <Text style={styles.branchShort}>{branch.shortAddress}</Text>
              <View style={styles.hoursPill}>
                <Ionicons name="time-outline" size={11} color={COLORS.goldPrimary} />
                <Text style={styles.hoursText}>{branch.hours}</Text>
              </View>
            </View>

            <View style={styles.servicesWrap}>
              {branch.services.map((srv) => (
                <View key={srv} style={styles.serviceChip}>
                  <Ionicons name="checkmark" size={11} color={COLORS.goldPrimary} />
                  <Text style={styles.serviceText}>{srv}</Text>
                </View>
              ))}
            </View>

            <View style={styles.addressBox}>
              <Ionicons name="location" size={15} color={COLORS.goldPrimary} style={{ marginTop: 2 }} />
              <Text style={styles.addressText}>{branch.address}</Text>
            </View>

            <View style={styles.branchActionsRow}>
              <TouchableOpacity
                style={styles.directionsBtn}
                onPress={() => openMaps(branch.mapQuery)}
                activeOpacity={0.85}
              >
                <Ionicons name="navigate" size={15} color={COLORS.actionText} />
                <Text style={styles.directionsBtnText}>Get Directions</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.branchCallBtn}
                onPress={callHelpline}
                activeOpacity={0.85}
              >
                <Ionicons name="call-outline" size={15} color={COLORS.textPrimary} />
                <Text style={styles.branchCallBtnText}>Call Branch</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}

        {/* Interactive Pune Booking Partner Network */}
        <View style={[styles.sectionHead, { marginTop: 10 }]}>
          <Text style={styles.sectionOverline}>PUNE BOOKING NETWORK</Text>
          <Text style={styles.sectionTitle}>Authorized partners near you</Text>
          <Text style={styles.sectionSub}>
            Select your Pune neighborhood to connect with our nearest authorized booking partner.
          </Text>
        </View>

        <View style={styles.partnerPanel}>
          {/* Search Input */}
          <View style={styles.searchWrap}>
            <Ionicons name="search" size={16} color={COLORS.textMuted} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search Pune area (e.g. Baner, Hinjewadi)..."
              placeholderTextColor={COLORS.textMuted}
              value={areaSearch}
              onChangeText={setAreaSearch}
            />
            {areaSearch.length > 0 && (
              <TouchableOpacity onPress={() => setAreaSearch('')}>
                <Ionicons name="close-circle" size={18} color={COLORS.textMuted} />
              </TouchableOpacity>
            )}
          </View>

          {/* Interactive Area Grid */}
          <View style={styles.areaGrid}>
            {filteredAreas.map((area) => {
              const isSelected = selectedArea === area.name;
              return (
                <TouchableOpacity
                  key={area.name}
                  style={[styles.areaChip, isSelected && styles.areaChipActive]}
                  onPress={() => setSelectedArea(area.name)}
                  activeOpacity={0.8}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.areaName, isSelected && { color: COLORS.goldPrimary }]} numberOfLines={1}>
                      {area.name}
                    </Text>
                    <Text style={styles.areaZone}>{area.zone}</Text>
                  </View>
                  <Ionicons
                    name={isSelected ? 'checkmark-circle' : 'chevron-forward'}
                    size={15}
                    color={isSelected ? COLORS.goldPrimary : COLORS.textMuted}
                  />
                </TouchableOpacity>
              );
            })}
          </View>

          {filteredAreas.length === 0 && (
            <Text style={styles.emptySearchText}>
              No Pune area matching "{areaSearch}". Call our helpline to find the nearest partner.
            </Text>
          )}

          {/* Selected Area Action Box */}
          <View style={styles.selectedPartnerBox}>
            <Text style={styles.selectedOverline}>SELECTED PARTNER AREA</Text>
            <Text style={styles.selectedAreaTitle}>{selectedArea}, Pune</Text>
            <Text style={styles.selectedAreaSub}>
              Our support desk confirms the exact verified partner address before your visit.
            </Text>

            <View style={styles.selectedActionsRow}>
              <TouchableOpacity
                style={styles.selectedCallBtn}
                onPress={callHelpline}
                activeOpacity={0.88}
              >
                <Ionicons name="call" size={14} color={COLORS.actionText} />
                <Text style={styles.selectedCallText}>Call for {selectedArea}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.selectedWaBtn}
                onPress={() =>
                  openWhatsApp(
                    `Hi BookMyVilla, I am near ${selectedArea}, Pune and would like to connect with the nearest authorized booking partner.`
                  )
                }
                activeOpacity={0.88}
              >
                <Ionicons name="logo-whatsapp" size={15} color="#FFFFFF" />
                <Text style={styles.selectedWaText}>WhatsApp</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Confidence Pillars */}
        <View style={styles.trustCard}>
          <Text style={styles.trustHeading}>Book with Confidence</Text>
          {[
            { icon: 'chatbubbles-outline', title: 'Speak to a real person', sub: 'Reach our villa specialists by phone, WhatsApp, or email.' },
            { icon: 'business-outline', title: 'Verified hill offices', sub: 'Visit our Lonavala or Mahabaleshwar branches anytime.' },
            { icon: 'shield-checkmark-outline', title: 'Guided partner visits', sub: 'We confirm your nearest Pune partner point before you visit.' },
          ].map((item, idx) => (
            <View key={idx} style={styles.trustRow}>
              <View style={styles.trustIconCircle}>
                <Ionicons name={item.icon} size={18} color={COLORS.goldPrimary} />
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.trustTitle}>{item.title}</Text>
                <Text style={styles.trustSub}>{item.sub}</Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const createStyles = (COLORS, mode) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.bgMain },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      paddingBottom: 10,
      backgroundColor: COLORS.bgDeep,
      borderBottomWidth: 1,
      borderBottomColor: COLORS.borderLight,
    },
    backBtn: { padding: 4 },
    headerCenter: { alignItems: 'center' },
    headerSub: {
      fontSize: 9,
      fontWeight: '700',
      color: COLORS.goldPrimary,
      letterSpacing: 1.5,
      marginTop: 2,
    },
    scrollContent: { padding: 16 },

    // Hero Card
    heroCard: {
      backgroundColor: COLORS.bgCard,
      borderRadius: 18,
      padding: 18,
      borderWidth: 1,
      borderColor: COLORS.borderLight,
      marginBottom: 20,
    },
    eyebrowPill: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'flex-start',
      gap: 6,
      backgroundColor: 'rgba(212, 175, 55, 0.14)',
      borderWidth: 1,
      borderColor: 'rgba(212, 175, 55, 0.35)',
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 999,
      marginBottom: 12,
    },
    eyebrowText: {
      fontSize: 10,
      fontWeight: '800',
      color: COLORS.goldPrimary,
      letterSpacing: 1,
    },
    heroTitle: {
      fontSize: 24,
      fontWeight: '800',
      color: COLORS.textPrimary,
      lineHeight: 30,
    },
    heroDesc: {
      fontSize: 13,
      color: COLORS.textSecondary,
      lineHeight: 19,
      marginTop: 8,
      marginBottom: 16,
    },
    heroBtnRow: { flexDirection: 'row', gap: 10 },
    callBtn: {
      flex: 1.4,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      backgroundColor: COLORS.goldPrimary,
      paddingVertical: 12,
      borderRadius: 12,
    },
    callBtnText: { color: COLORS.actionText, fontSize: 13, fontWeight: '800' },
    whatsappBtn: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      backgroundColor: '#25D366',
      paddingVertical: 12,
      borderRadius: 12,
    },
    whatsappBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
    emailRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginTop: 14,
      paddingTop: 12,
      borderTopWidth: 1,
      borderTopColor: COLORS.borderLight,
    },
    emailText: { fontSize: 12, color: COLORS.textMuted, fontWeight: '600' },

    // Section Headings
    sectionHead: { marginBottom: 12 },
    sectionOverline: {
      fontSize: 10,
      fontWeight: '800',
      color: COLORS.goldPrimary,
      letterSpacing: 1.4,
      marginBottom: 4,
    },
    sectionTitle: { fontSize: 20, fontWeight: '800', color: COLORS.textPrimary },
    sectionSub: { fontSize: 12.5, color: COLORS.textMuted, marginTop: 4, lineHeight: 18 },

    // Branch Cards
    branchCard: {
      backgroundColor: COLORS.bgCard,
      borderRadius: 16,
      padding: 16,
      borderWidth: 1,
      borderColor: COLORS.borderLight,
      marginBottom: 14,
    },
    branchTopRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 12,
    },
    branchIconBox: {
      width: 42,
      height: 42,
      borderRadius: 12,
      backgroundColor: 'rgba(212, 175, 55, 0.14)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    officialBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      backgroundColor: 'rgba(22, 163, 74, 0.12)',
      borderWidth: 1,
      borderColor: 'rgba(22, 163, 74, 0.3)',
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 999,
    },
    officialBadgeText: { fontSize: 10, fontWeight: '800', color: '#16a34a', letterSpacing: 0.6 },
    branchRegion: {
      fontSize: 10,
      fontWeight: '800',
      color: COLORS.goldPrimary,
      letterSpacing: 1.2,
    },
    branchTitle: { fontSize: 19, fontWeight: '800', color: COLORS.textPrimary, marginTop: 2 },
    branchMetaRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
      marginTop: 4,
      marginBottom: 12,
    },
    branchShort: { fontSize: 13, color: COLORS.textSecondary, fontWeight: '500' },
    hoursPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      backgroundColor: COLORS.bgDeep,
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 999,
      borderWidth: 1,
      borderColor: COLORS.borderLight,
    },
    hoursText: { fontSize: 10.5, color: COLORS.textSecondary, fontWeight: '600' },
    servicesWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 12 },
    serviceChip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      backgroundColor: COLORS.bgDeep,
      borderWidth: 1,
      borderColor: COLORS.borderLight,
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 8,
    },
    serviceText: { fontSize: 11, color: COLORS.textSecondary },
    addressBox: {
      flexDirection: 'row',
      gap: 8,
      backgroundColor: COLORS.bgDeep,
      padding: 12,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: COLORS.borderLight,
      marginBottom: 12,
    },
    addressText: { flex: 1, fontSize: 12, color: COLORS.textSecondary, lineHeight: 18 },
    branchActionsRow: { flexDirection: 'row', gap: 10 },
    directionsBtn: {
      flex: 1.2,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      backgroundColor: COLORS.goldPrimary,
      paddingVertical: 10,
      borderRadius: 10,
    },
    directionsBtnText: { color: COLORS.actionText, fontSize: 12.5, fontWeight: '700' },
    branchCallBtn: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      borderWidth: 1,
      borderColor: COLORS.borderLight,
      backgroundColor: COLORS.bgDeep,
      paddingVertical: 10,
      borderRadius: 10,
    },
    branchCallBtnText: { color: COLORS.textPrimary, fontSize: 12.5, fontWeight: '600' },

    // Pune Partner Panel
    partnerPanel: {
      backgroundColor: COLORS.bgCard,
      borderRadius: 16,
      padding: 14,
      borderWidth: 1,
      borderColor: COLORS.borderLight,
      marginBottom: 18,
    },
    searchWrap: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      backgroundColor: COLORS.bgDeep,
      borderWidth: 1,
      borderColor: COLORS.borderLight,
      borderRadius: 10,
      paddingHorizontal: 12,
      paddingVertical: 8,
      marginBottom: 12,
    },
    searchInput: { flex: 1, color: COLORS.textPrimary, fontSize: 13, paddingVertical: 0 },
    areaGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      gap: 8,
    },
    areaChip: {
      width: '48.5%',
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: COLORS.bgDeep,
      borderWidth: 1,
      borderColor: COLORS.borderLight,
      borderRadius: 10,
      padding: 10,
    },
    areaChipActive: {
      borderColor: COLORS.goldPrimary,
      backgroundColor: 'rgba(212, 175, 55, 0.1)',
    },
    areaName: { fontSize: 12.5, fontWeight: '700', color: COLORS.textPrimary },
    areaZone: { fontSize: 10.5, color: COLORS.textMuted, marginTop: 1 },
    emptySearchText: {
      textAlign: 'center',
      color: COLORS.textMuted,
      fontSize: 12.5,
      paddingVertical: 16,
    },
    selectedPartnerBox: {
      marginTop: 14,
      backgroundColor: COLORS.bgDeep,
      borderWidth: 1,
      borderColor: COLORS.goldPrimary,
      borderRadius: 12,
      padding: 14,
    },
    selectedOverline: {
      fontSize: 9.5,
      fontWeight: '800',
      color: COLORS.goldPrimary,
      letterSpacing: 1.2,
    },
    selectedAreaTitle: { fontSize: 16, fontWeight: '800', color: COLORS.textPrimary, marginTop: 2 },
    selectedAreaSub: { fontSize: 11.5, color: COLORS.textMuted, marginTop: 4, lineHeight: 16 },
    selectedActionsRow: { flexDirection: 'row', gap: 10, marginTop: 12 },
    selectedCallBtn: {
      flex: 1.4,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      backgroundColor: COLORS.goldPrimary,
      paddingVertical: 10,
      borderRadius: 10,
    },
    selectedCallText: { color: COLORS.actionText, fontSize: 12, fontWeight: '700' },
    selectedWaBtn: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      backgroundColor: '#25D366',
      paddingVertical: 10,
      borderRadius: 10,
    },
    selectedWaText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },

    // Confidence Card
    trustCard: {
      backgroundColor: COLORS.bgCard,
      borderRadius: 16,
      padding: 16,
      borderWidth: 1,
      borderColor: COLORS.borderLight,
    },
    trustHeading: { fontSize: 16, fontWeight: '800', color: COLORS.textPrimary, marginBottom: 12 },
    trustRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
    trustIconCircle: {
      width: 38,
      height: 38,
      borderRadius: 10,
      backgroundColor: 'rgba(212, 175, 55, 0.14)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    trustTitle: { fontSize: 13, fontWeight: '700', color: COLORS.textPrimary },
    trustSub: { fontSize: 11.5, color: COLORS.textMuted, marginTop: 2, lineHeight: 16 },
  });
