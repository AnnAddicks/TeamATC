import React, { useEffect, useState } from "react";
import { CircularProgress } from "@material-ui/core";
import MonthlyBreakdownCard from "./MonthlyBreakdownCard";
import ActivityDB from "../Activity/ActivityDB"; // <-- adjust if needed
import Util from "../Util/Util";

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
        const end= new Date(queryDate.getFullYear(), queryDate.getMonth() + 1, 1);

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
  }, []);

  if (loading) return <CircularProgress />;
  if (loadError) return <div>Error loading breakdown: {loadError}</div>;

  //TODO this cannot be a constant string!
  const now = Util.formatDate(props.month);
  const title = props.month;
 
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
