export interface Shop {
  id: string;
  name: string;
  chairs: number;
  customers: number; // total people in the shop (being served + waiting)
  avgTime: number; // average service time in minutes
}
