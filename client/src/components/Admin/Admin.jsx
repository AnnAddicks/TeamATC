import React from 'react';
import { Redirect } from 'react-router';
import { withRouter } from 'react-router-dom';

import Users from "../User/Users.jsx";
import { withContext } from "../Auth/Session/Context";
import { Container, Grid, Button } from '@material-ui/core';
import { withStyles } from '@material-ui/core/styles';


import Util from "../Util/Util";

const styles = theme => ({
  root: {
    [theme.breakpoints.up('md')]: {
      marginLeft: "57px",
    },
    paddingTop: "10px"
  }
});

class Admin extends React.Component {

  state = {
    users: [],
    activities: [],
    loadingWinter: true,
    loadError: null,
  };

  async componentDidMount() {
    try {
      const firebase = Util.getFirebaseAuth();
      const db = firebase.firestore();

      // Dec 1, 2025 -> Mar 1, 2026 (exclusive)
      const start = new Date(2025, 11, 1);
      const end = new Date(2026, 2, 1);

      // USERS
      const usersSnap = await db.collection("users").get();
      const users = usersSnap.docs.map((d) => ({
        uid: d.id,
        ...d.data(),
        displayName: d.data().displayName || d.data().name || d.data().fullName || "",
      }));

      // ACTIVITIES
      const actsQuery = db
        .collection("activities")
        .where("activityDateTime", ">=", start)
        .where("activityDateTime", "<", end);

      const actsSnap = await actsQuery.get();
      const activities = actsSnap.docs.map((d) => ({ id: d.id, ...d.data() }));

      this.setState({ users, activities, loadingWinter: false, loadError: null });
    } catch (e) {
      this.setState({
        loadingWinter: false,
        loadError: e?.message || String(e),
      });
    }
  }

  // route to new user ( create )
  createUser = () => {
    this.props.history.push({
      pathname: '/userform'
    });
  }

  // go back to where you came from
  goBack = () => {
    this.props.history.goBack();
  }

  render() {
    const { classes } = this.props;
    const message = this.props && this.props.location && this.props.location.state ? this.props.location.state.message : "";


    if (this.props.context.authUser && this.props.context.isAdmin) {
      return (
        <div className={classes.root}>
          <Container>

            {/* Existing Admin UI */}
            <Grid container>
              <Button variant="contained" color="primary" onClick={this.createUser}>
                Create User
              </Button>
            </Grid>

            <Users />
            <div>{message}</div>
          </Container>
        </div>
      );
    } else if (this.props.context.authUser) {
      return (
        <Redirect to="/actitivies" />
      );
    } else {
      return (
        <Redirect to="/signin" />
      );
    }
  }
}

export default withRouter(withContext(withStyles(styles)(Admin)));
