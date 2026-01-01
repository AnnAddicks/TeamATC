import React, { useEffect, useState } from "react";
import { CircularProgress } from "@material-ui/core";
import MonthlyBreakdownCard from "./MonthlyBreakdownCard";
import ActivityDB from "../Activity/ActivityDB"; // <-- adjust if needed

export default function MonthlyBreakdownWidget(props) {
  const [users, setUsers] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
console.log("title: " + props.title);
console.log("monthGoal: " + props.monthGoal);
console.log("miles: " + props.miles);
  useEffect(() => {
    let mounted = true;

    async function load() {
      try {
        setLoading(true);
        setLoadError(null);

        // Pull a chunk of recent activities from the CURRENT challenge
        // ActivityDB resolves dbActivitiesRef via Util.promiseGetChallengeDBRefs()
        // and converts activityDateTime to a JS Date.
        const { activities: recentActivities } = await ActivityDB.getFiltered(
          null,
          2000 // bump if your club logs a lot; keep reasonable for performance
        );

        //TODO this cannot be a constant string!
        const now = new Date();
        if(props.month == 'December' && now.getMonth() != 11) {
          now.setFullYear(now.getFullYear-1);
        }
        const start = new Date(now.getFullYear(), now.getMonth(), 1);
        const end = new Date(now.getFullYear(), now.getMonth() + 1, 1);

        // Filter to current month
        const monthActivities = (recentActivities || []).filter((a) => {
          const dt = a?.activityDateTime;
          return dt instanceof Date && dt.getMonth == now.getMonth;//dt >= start && dt < end;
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

        if (mounted) {console.log("mounted");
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
  var thisYear = new Date().getFullYear();console.log("this year initial: " + thisYear)
  if(props.month=="December" && new Date().getMonth() != "December"){
    thisYear = new Date().getFullYear() -1;console.log("this year if: " + thisYear)
  }

  const now = new Date();
  now.setMonth(props.month)
  now.setFullYear(thisYear);
  const title = now.toLocaleString("default", { month: "long", year: "numeric" });
console.log("about to return Monthly Breakdown card!");console.dir(props);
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
