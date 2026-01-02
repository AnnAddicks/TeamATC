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

        // Pull a chunk of recent activities from the CURRENT challenge
        // ActivityDB resolves dbActivitiesRef via Util.promiseGetChallengeDBRefs()
        // and converts activityDateTime to a JS Date.
        /*const { activities: recentActivities } = await ActivityDB.getFiltered(
          null,
          2000 // bump if your club logs a lot; keep reasonable for performance
        );*/
        let queryDate = Util.formatDate(props.month);
        const start1 = new Date(queryDate.getFullYear(), queryDate.getMonth(), 1);
        const end1 = new Date(queryDate.getFullYear(), queryDate.getMonth() + 1, 1);

        const { activities: recentActivities } = await ActivityDB.getBetweenDates(start1, end1, 5000);

        //TODO this cannot be a constant string!
        var cardYear = new Date().getFullYear();console.log("cardYear: " + cardYear);
        if(props.month == "December" && new Date().getMonth() != 11)
          cardYear = cardYear - 1;console.log("cardYear inside: " + cardYear);

        var month = 11;  //December
        if(props.month === "January") {
          month = 0
        }else if(props.month === "February") {
          month = 1
        }
        const now = new Date(cardYear, month);console.log ("NOW: " + now);


        const start = new Date(now.getFullYear(), now.getMonth(), 1);
        const end = new Date(now.getFullYear(), now.getMonth() + 1, 1);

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
  const now = new Date("December 1, 2025 03:24:00");
  const title = now.toLocaleString("default", { month: "long", year: "numeric" });
 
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
