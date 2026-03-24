export interface TimeSlot {
  id: string;
  startTime: string;
  endTime: string;
  isBooked: boolean;
  isPast: boolean;
}

export interface DayOption {
  label: string;
  value: string;
}

const BOOKED_SLOTS: Record<string, number[]> = {
  "field-1": [10, 11, 18, 19, 20],
  "field-2": [9, 14, 15, 16],
  "field-3": [8, 9, 10, 19, 20, 21],
  "field-4": [12, 13],
};

export const generateMockSlots = (fieldId: string, date: string): TimeSlot[] => {
  const hours = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22];
  const now = new Date();
  const today = now.toISOString().split("T")[0];
  const currentHour = now.getHours();

  return hours.map((h) => ({
    id: `${fieldId}-${date}-${h}`,
    startTime: `${h}:00`,
    endTime: `${h + 1}:00`,
    isBooked: (BOOKED_SLOTS[fieldId] || []).includes(h),
    isPast: date === today && h <= currentHour,
  }));
};

export const getNext7Days = (): DayOption[] => {
  const days: DayOption[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    const weekdays = ["Yak", "Dush", "Sesh", "Chor", "Pay", "Jum", "Shan"];
    const dayNum = d.getDate();
    const month = d.getMonth() + 1;
    days.push({
      label:
        i === 0
          ? "Bugun"
          : i === 1
          ? "Ertaga"
          : `${weekdays[d.getDay()]} ${dayNum}.${month < 10 ? "0" + month : month}`,
      value: d.toISOString().split("T")[0],
    });
  }
  return days;
};

export const getNext3Days = (): DayOption[] => getNext7Days().slice(0, 3);
