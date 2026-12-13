export interface RoomTypeItem {
  id: string;
  name: string;
  description: string;
  pricePerNight: number;
  maxGuests: number;
  bedType: string;
  sizeSqFt: number;
  imageUrl: string;
  amenities: string[];
}

export interface HotelItem {
  id: string;
  slug: string;
  name: string;
  city: string;
  state: string;
  address: string;
  rating: number;
  reviewCount: number;
  pricePerNight: number;
  originalPrice?: number;
  tag?: string;
  isFeatured?: boolean;
  isRecommended?: boolean;
  description: string;
  imageUrl: string;
  gallery: string[];
  amenities: string[];
  rooms: RoomTypeItem[];
}

export interface DestinationItem {
  id: string;
  name: string;
  state: string;
  propertyCount: number;
  startingPrice: number;
  imageUrl: string;
}

export interface OfferItem {
  id: string;
  title: string;
  subtitle: string;
  code: string;
  discountLabel: string;
  validUntil: string;
}

export interface ReviewItem {
  id: string;
  guestName: string;
  location: string;
  hotelName: string;
  rating: number;
  comment: string;
  stayDate: string;
}
