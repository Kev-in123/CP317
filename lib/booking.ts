// A reservation, shared by the customer and staff sides.
export type Reservation = {
    id: number;
    vehicleId: number;
    userEmail: string;
    start: string;   // 'YYYY-MM-DD' pickup date
    end: string;     // 'YYYY-MM-DD' return date
    total: number;   // days x daily rate, fixed when the booking is made
    status: "Confirmed" | "Cancelled";
};
