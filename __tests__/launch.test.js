// Opening the app comes first: reminders and widgets wait a few seconds, and what the phone
// already has is not given to it again.
const mockCalls = { cancel: 0, add: 0, widget: 0 };
jest.mock("react-native", () => ({ Platform: { OS: "android" } }));
jest.mock("expo-constants", () => ({ default: { executionEnvironment: "standalone" } }));
jest.mock("../src/widgets/TodayWidget", () => ({ default: { updateSnapshot: () => { mockCalls.widget += 1; } } }));
jest.mock("../src/widgets/QuranWidget", () => ({ default: { updateSnapshot: () => { mockCalls.widget += 1; } } }));
jest.mock("../src/widgets/MothersWidget", () => ({ default: { updateSnapshot: () => { mockCalls.widget += 1; } } }));
jest.mock("expo-notifications", () => ({
  SchedulableTriggerInputTypes: { DATE: "date", WEEKLY: "weekly", DAILY: "daily" }, AndroidImportance: {},
  setNotificationHandler() {}, setNotificationChannelAsync: async () => {},
  getPermissionsAsync: async () => ({ status: "granted" }),
  cancelAllScheduledNotificationsAsync: async () => { mockCalls.cancel += 1; },
  scheduleNotificationAsync: async () => { mockCalls.add += 1; },
}));
const { initialState } = require("../src/state/logic");
const place = { lat: 19.07, lon: 72.87, place: "Mumbai", country: "IN" };

test("the same reminders are given to the phone once; a change gives them anew", async () => {
  jest.useFakeTimers({ now: new Date("2026-12-28T10:00:00+05:30") });
  const { syncReminders } = require("../src/notifications");
  const s = initialState();
  s.prayer = { ...s.prayer, ...place };
  await syncReminders(s);
  const n = mockCalls.add;
  expect(n).toBeGreaterThan(20);
  await syncReminders({ ...s });
  expect(mockCalls).toMatchObject({ cancel: 1, add: n });
  await syncReminders({ ...s, reminders: { ...s.reminders, friday: false } });
  expect(mockCalls.cancel).toBe(2);
  expect(mockCalls.add).toBe(n * 2 - 2); // the two of Friday are gone
  await syncReminders(s);
  expect(mockCalls.cancel).toBe(3);
  jest.useRealTimers();
});
test("the widgets wait for the opening, unless the app is going away", () => {
  jest.useFakeTimers({ now: new Date("2026-12-28T10:00:00+05:30") });
  jest.isolateModules(() => {
    const { syncWidget } = require("../src/widgetSync");
    const s = initialState();
    syncWidget(s);
    syncWidget({ ...s });
    expect(mockCalls.widget).toBe(0);
    jest.advanceTimersByTime(4100);
    expect(mockCalls.widget).toBe(3);
  });
  jest.isolateModules(() => {
    mockCalls.widget = 0;
    const { syncWidget } = require("../src/widgetSync");
    syncWidget(initialState(), new Date(), true);
    expect(mockCalls.widget).toBe(3);
    jest.advanceTimersByTime(5000);
    expect(mockCalls.widget).toBe(3);
  });
  jest.useRealTimers();
});
