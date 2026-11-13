export type Vehicle = {
    id: number;
    make: string;
    model: string;
    category: string;
    rate: number;
    active: boolean;
};

export type VehicleInput = {
    make: string;
    model: string;
    category: string;
    rate: string | number;
};

export function addVehicle(vehicle: Vehicle[], data: VehicleInput) {
    if (!data.make || !data.model || !data.category || Number(data.rate)) {
        return {ok: false as const};
    }
};