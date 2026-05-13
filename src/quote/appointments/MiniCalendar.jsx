import React from "react";
import PropTypes from "prop-types";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import {
  addDays,
  format,
  isSameDay,
  isToday,
  isBefore,
  startOfWeek,
} from "date-fns";

const MiniCalendar = ({
  availableDates,
  selectedDate,
  setSelectedDate,
  locale,
}) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (availableDates?.length === 0) return null;
  const validAvailableDates = availableDates
    ?.map((d) => {
      if (!d?.date) return null;

      let dt;

      if (d.date instanceof Date) {
        dt = new Date(d.date);
      } else if (typeof d.date === "string") {
        const datePart = d.date.split(" ")[0];
        const parts = datePart.split("/");

        if (parts.length !== 3) return null;

        const [month, day, year] = parts;
        dt = new Date(year, month - 1, day);
      } else {
        return null;
      }

      dt.setHours(0, 0, 0, 0);
      return dt;
    })
    .filter((d) => !isBefore(d, today))
    .sort((a, b) => a - b);

  if (!validAvailableDates.length) return null;

  //Previous Code Needed 
  
  // const firstAvailable = validAvailableDates[0];
  // const startDayIndex = firstAvailable?.getDay();

  // const totalCells = startDayIndex + 14;

  // const calendarCells = Array.from({ length: totalCells }, (_, i) => {
  //   if (i < startDayIndex) return null;
  //   const day = addDays(firstAvailable, i - startDayIndex);
  //   day.setHours(0, 0, 0, 0);
  //   return day;
  // });

  const firstAvailable = validAvailableDates[0];

  const firstDayOfWeek = startOfWeek(firstAvailable, { locale });

  const startDayIndex =
    (firstAvailable.getTime() - firstDayOfWeek.getTime()) /
    (1000 * 60 * 60 * 24);

  const totalCells = startDayIndex + 14;

  const calendarCells = Array.from({ length: totalCells }, (_, i) => {
    if (i < startDayIndex) return null;
    const day = addDays(firstAvailable, i - startDayIndex);
    day.setHours(0, 0, 0, 0);
    return day;
  });

  const handleDateClick = (date) => {
    const isAvailable = validAvailableDates?.some((d) => isSameDay(d, date));
    if (isAvailable) {
      setSelectedDate(date);
    }
  };

  const weekStart = startOfWeek(new Date(), { locale });

  const weekDays = Array.from({ length: 7 }).map((_, i) =>
    format(addDays(weekStart, i), "EEE", { locale }).toUpperCase()
  );

  return (
    <Box>
      <Box display="grid" gridTemplateColumns="repeat(7, 44px)" gap={1} mb={1}>
        {weekDays.map((day) => (
          <Box key={day} sx={{ textAlign: "center" }}>
            <Typography fontSize={12} color="#666">
              {day}
            </Typography>
          </Box>
        ))}
      </Box>

      <Box display="grid" gridTemplateColumns="repeat(7, 44px)" gap={1}>
        {calendarCells.map((date, index) => {
          if (!date) {
            return <Box key={index} width={44} height={44} />;
          }

          const isAvailable = validAvailableDates.some((d) =>
            isSameDay(d, date)
          );
          const selected = selectedDate && isSameDay(date, selectedDate);
          const todayDot = isToday(date);

          return (
            <Box
              key={date.toISOString()}
              onClick={() => handleDateClick(date)}
              sx={{
                width: 44,
                height: 44,
                borderRadius: 1,
                bgcolor: isAvailable ? "#f2f2f2" : "",
                cursor: isAvailable ? "pointer" : "not-allowed",
                color: isAvailable ? "inherit" : "#ccc",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                position: "relative",
                boxShadow: selected ? "0 4px 10px #76bc21" : "none",
                // "&:hover": isAvailable ? { bgcolor: "#e0f0ff" } : {},
              }}
            >
              <Typography fontSize={14}>{format(date, "d")}</Typography>

              {todayDot && (
                <Box
                  sx={{
                    width: 5,
                    height: 5,
                    bgcolor: "#1c355e",
                    borderRadius: "50%",
                    position: "absolute",
                    bottom: 4,
                  }}
                />
              )}
            </Box>
          );
        })}
      </Box>
    </Box>
  );
};

MiniCalendar.propTypes = {
  availableDates: PropTypes.array.isRequired,
  selectedDate: PropTypes.instanceOf(Date),
  setSelectedDate: PropTypes.func.isRequired,
  locale: PropTypes.object.isRequired,
};

export default MiniCalendar;
