import React, { useEffect, useState } from "react";
import { CircularProgress } from "@material-ui/core";
import MonthlyBreakdownCard from "./MonthlyBreakdownCard";
import ActivityDB from "../Activity/ActivityDB"; // <-- adjust if needed
import Util from "../Util/Util";

const toDateSafe = (x) => {
  if (!x) return null;
  if (x instanceof Date) return x;
  if (typeof x.toDate === "function") return x.toDate(); // Firestore Timestamp
  if (x.seconds) return new Date(x.seconds * 1000); // serialized Timestamp
  if (typeof x === "string" || typeof x === "number") return new Date(x);
  return new Date(x);
};

export default function MonthlyBreakdownWidget(props) {
  const [users, setUsers] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  useEffect(() => {
    let mounted = true;

    async function load() {
      try {
        setLoading(true);
        setLoadError(null);


        let queryDate = Util.formatDate(props.month);
        const start = new Date(queryDate.getFullYear(), queryDate.getMonth(), 1);
        let end = new Date(queryDate.getFullYear(), queryDate.getMonth() + 1, 1);

        // If challengeEndDate is provided, use the minimum of month end or challenge end
        if (props.challengeEndDate) {
          const challengeEnd = toDateSafe(props.challengeEndDate);
          if (challengeEnd && !isNaN(challengeEnd.getTime())) {
            // Add 1 day to include the full challenge end date
            const challengeEndPlusOne = new Date(challengeEnd.getTime() + 24 * 60 * 60 * 1000);
            // Use whichever is later: normal month end or challenge end
            end = challengeEndPlusOne > end ? challengeEndPlusOne : end;
          }
        }

        const { activities: recentActivities } = await ActivityDB.getBetweenDates(start, end, 2000);

        // Filter to current month
        const monthActivities = (recentActivities || []).filter((a) => {
          const dt = a?.activityDateTime;
          return dt instanceof Date && dt >= start && dt < end;
        });

        // Build users list from activities (docs include uid + displayName)
        const userMap = {};
        monthActivities.forEach((a) => { 
          if (!a?.uid) return;
          if (!userMap[a.uid]) {
            userMap[a.uid] = {
              uid: a.uid,
              displayName: a.displayName || "Unknown",
              
            };

            }
        });

        if (mounted) {
          setUsers(Object.values(userMap));
          setActivities(monthActivities);
          setLoading(false);
        }
      } catch (e) {
        if (mounted) {
          setLoadError(e?.message || String(e));
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      mounted = false;
    };
  }, [props.month, props.challengeEndDate]);

  if (loading) return <CircularProgress />;
  if (loadError) return <div>Error loading breakdown: {loadError}</div>;

  //TODO this cannot be a constant string!
  const now = Util.formatDate(props.month);
 
  return (
    <MonthlyBreakdownCard
      title={props.title}
      monthIndex={now.getMonth()}
      year={now.getFullYear()}
      users={users}
      activities={activities}
      monthGoal={{ type: props.monthGoal, miles: props.miles }}
    />
  );
}
