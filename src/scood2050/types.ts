export type LanguageCode = 'ar' | 'fr' | 'en';
export type CategoryId = string;

export interface Category {
  id: CategoryId;
  label: Record<LanguageCode, string>;
  icon: string;
}

export interface Product {
  id: string;
  name: string;
  nameAr: string;
  categoryId: CategoryId;
  price: number;
  image: string;
  description: string;
  requiresPreparation?: boolean;
  tag?: Record<LanguageCode, string>;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface NotificationItem {
  id: string;
  title: Record<LanguageCode, string>;
  body: Record<LanguageCode, string>;
  time: Record<LanguageCode, string>;
  unread: boolean;
}

export type NavTab = 'home' | 'discover' | 'favorites' | 'notifications' | 'profile';

export interface Strings {
  basketTitle: string;
  basketEmpty: string;
  basketEmptyCta: string;
  total: string;
  checkout: string;
  seeMenu: string;
  welcome: string;
  headline: string;
  subline: string;
  menuTitle: string;
  addedToCart: string;
  removedFromCart: string;
  addedToFavorites: string;
  removedFromFavorites: string;
  searchPlaceholder: string;
  searchNoResults: string;
  favoritesTitle: string;
  favoritesEmpty: string;
  favoritesEmptyHint: string;
  notificationsTitle: string;
  notificationsEmpty: string;
  profileTitle: string;
  profileGuest: string;
  profileGuestHint: string;
  profileLanguage: string;
  profileFavorites: string;
  profileItems: string;
  profileAboutTitle: string;
  profileAboutBody: string;
  profileHours: string;
  profileAddress: string;
  profileVersion: string;
  nav: Record<NavTab, string>;
  viewItem: string;
  addToBasket: string;
  description: string;
  orderTitle: string;
  orderTypeDineIn: string;
  orderTypeTakeaway: string;
  orderName: string;
  orderNamePlaceholder: string;
  orderTable: string;
  orderTablePlaceholder: string;
  orderNotes: string;
  orderNotesPlaceholder: string;
  orderPayment: string;
  orderPaymentCash: string;
  orderPaymentCard: string;
  orderConfirm: string;
  orderSuccessTitle: string;
  orderSuccessBody: string;
  orderSuccessOrderNo: string;
  orderPreviewNote: string;
  orderBackHome: string;
  close: string;
  languageLabel: string;
  itemsCount: string;
  pricesInDt: string;
  openMenu: string;
  openBasket: string;
}
