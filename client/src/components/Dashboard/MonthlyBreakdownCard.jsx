import React, { useMemo, useState } from "react";
import {
  Card,
  CardContent,
  Typography,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Tooltip,
  Box,
} from "@material-ui/core";
import LaunchIcon from "@material-ui/icons/Launch";

const format1 = (n) => (Math.round(n * 10) / 10).toFixed(1);

export default function MonthlyBreakdownCard({
  title,
  monthIndex, // Dec=11, Jan=0, Feb=1
  currentOverallResults = [],
  monthGoal, // { type: "Swim"|"Bike"|"Run", miles: number }
  allThreeGoal = { swim: 10, bike: 200, run: 75 },
}) {
  const [expanded, setExpanded] = useState(false);

  const handleExpand = () => setExpanded(true);
  const handleClose = () => setExpanded(false);

  // Map monthIndex to the field prefix (11=Dec, 0=Jan, 1=Feb)
  const getMonthPrefix = (idx) => {
    if (idx === 11) return "december";
    if (idx === 0) return "january";
    if (idx === 1) return "february";
    return null;
  };

  const rows = useMemo(() => {
    const monthPrefix = getMonthPrefix(monthIndex);

    // Determine which column to sort by for the month goal
    const goalKey =
      monthGoal?.type === "Swim"
        ? "swim"
        : monthGoal?.type === "Bike"
        ? "bike"
        : monthGoal?.type === "Run"
        ? "run"
        : "bike";

    // Build rows from pre-calculated results (userRecord entries only)
    const userResults = (currentOverallResults || []).filter(r => r.userRecord);

    const rowData = userResults.map((r) => {
      // Get the monthly totals using the month prefix
      const swim = monthPrefix ? Number(r[`${monthPrefix}Swim`] || 0) : 0;
      const bike = monthPrefix ? Number(r[`${monthPrefix}Bike`] || 0) : 0;
      const run = monthPrefix ? Number(r[`${monthPrefix}Run`] || 0) : 0;

      return {
        uid: r.uid,
        displayName: r.displayName || "(no name)",
        swim,
        bike,
        run,
      };
    });

    const rowRank = (r) => {
      const hitAllThree =
        r.swim >= allThreeGoal.swim &&
        r.bike >= allThreeGoal.bike &&
        r.run >= allThreeGoal.run;

      if (hitAllThree) return 0; // yellow first

      const hitMonthGoal =
        (monthGoal?.type === "Swim" && r.swim >= monthGoal.miles) ||
        (monthGoal?.type === "Bike" && r.bike >= monthGoal.miles) ||
        (monthGoal?.type === "Run" && r.run >= monthGoal.miles);

      if (hitMonthGoal) return 1; // green second
      return 2; // everyone else
    };

    // Yellow -> Green -> Other, then sort by goal sport miles, then name
    return rowData.sort((a, b) => {
      const ra = rowRank(a);
      const rb = rowRank(b);
      if (ra !== rb) return ra - rb;

      const ga = Number(a[goalKey] || 0);
      const gb = Number(b[goalKey] || 0);
      if (ga !== gb) return gb - ga; // higher first

      return (a.displayName || "").localeCompare(b.displayName || "");
    });
  }, [currentOverallResults, monthIndex, monthGoal, allThreeGoal]);

  const getRowStyle = (r) => {
    const hitAllThree =
      r.swim >= allThreeGoal.swim &&
      r.bike >= allThreeGoal.bike &&
      r.run >= allThreeGoal.run;

    if (hitAllThree) return { backgroundColor: "#fff59d" }; // yellow

    const hitMonthGoal =
      (monthGoal?.type === "Swim" && r.swim >= monthGoal.miles) ||
      (monthGoal?.type === "Bike" && r.bike >= monthGoal.miles) ||
      (monthGoal?.type === "Run" && r.run >= monthGoal.miles);

    if (hitMonthGoal) return { backgroundColor: "#c8e6c9" }; // green

    return {};
  };

  // Display which field we are sorting by  
  const headerLabel = (label) => {
    if (monthGoal?.type === label) {
      return `${label}(mi)↓`;
    }
    return `${label}(mi)`;
  };

  const renderTable = (size = "small") => (
    <Table size={size}>
      <TableHead>
        <TableRow>
          <TableCell style={{ fontWeight: "bold" }}>Athlete</TableCell>
          <TableCell style={{ fontWeight: "bold" }} align="right">
            {headerLabel("Swim")}
          </TableCell>
          <TableCell style={{ fontWeight: "bold" }} align="right">
            {headerLabel("Bike")}
          </TableCell>
          <TableCell style={{ fontWeight: "bold" }} align="right">
            {headerLabel("Run")}
          </TableCell>
        </TableRow>
      </TableHead>

      <TableBody>
        {rows.map((r) => (
          <TableRow key={r.uid} style={getRowStyle(r)}>
            <TableCell>{r.displayName}</TableCell>
            <TableCell align="right">{format1(r.swim)}</TableCell>
            <TableCell align="right">{format1(r.bike)}</TableCell>
            <TableCell align="right">{format1(r.run)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );

  return (
    <>
      <Card style={{ height: "100%" }}>
        <CardContent id="monthlyBreakdown{{tite}}">
          <Box fontStyle="oblique" fontWeight="fontWeightBold">
            <Tooltip title="Show Results">
              <span onClick={handleExpand} style={{ cursor: "pointer" }}>
                {title}
              </span>
            </Tooltip>
            <div style={{ float: "right" }}>
              <Tooltip title="Show Results">
                <div onClick={handleExpand} style={{ cursor: "pointer" }}>
                  <LaunchIcon />
                </div>
              </Tooltip>
            </div>
          </Box>

          <Typography variant="body2" style={{ marginBottom: 12, marginTop: 8 }}>
            Green = {monthGoal?.type} ≥ {monthGoal?.miles} mi. Yellow = Swim ≥{" "}
            {allThreeGoal.swim}, Bike ≥ {allThreeGoal.bike}, Run ≥{" "}
            {allThreeGoal.run} (same month).
          </Typography>

          {renderTable("small")}
        </CardContent>
      </Card>

      <Dialog
        open={expanded}
        onClose={handleClose}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>{title}</DialogTitle>
        <DialogContent>
          <Typography variant="body2" style={{ marginBottom: 12 }}>
            Green = {monthGoal?.type} ≥ {monthGoal?.miles} mi. Yellow = Swim ≥{" "}
            {allThreeGoal.swim}, Bike ≥ {allThreeGoal.bike}, Run ≥{" "}
            {allThreeGoal.run} (same month).
          </Typography>

          {renderTable("medium")}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose} color="primary">
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}