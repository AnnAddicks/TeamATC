import React from "react";
import MonthlyBreakdownCard from "./MonthlyBreakdownCard";
import Util from "../Util/Util";

export default function MonthlyBreakdownWidget(props) {
  const now = Util.formatDate(props.month);

  return (
    <MonthlyBreakdownCard
      title={props.title}
      monthIndex={now.getMonth()}
      year={now.getFullYear()}
      currentOverallResults={props.currentOverallResults}
      monthGoal={{ type: props.monthGoal, miles: props.miles }}
    />
  );
}
