import React from "react";
import {
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Toolbar,
} from "@mui/material";
import DashboardIcon from "@mui/icons-material/Dashboard";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import HistoryIcon from "@mui/icons-material/History";
import PersonIcon from "@mui/icons-material/Person";
import LogoutIcon from "@mui/icons-material/Logout";
import { Link } from "react-router-dom";

const drawerWidth = 240;

function Sidebar() {
  const menuItems = [
  { text: "Dashboard", icon: <DashboardIcon />, path: "/" },
  { text: "Upload", icon: <CloudUploadIcon />, path: "/upload" },
  { text: "Teacher Input", icon: <CloudUploadIcon />, path: "/teacher-input" }, // 👈 new option
  { text: "History", icon: <HistoryIcon />, path: "/history" },
  { text: "Profile", icon: <PersonIcon />, path: "/profile" },
  { text: "Logout", icon: <LogoutIcon />, path: "/logout" },
];

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        [`& .MuiDrawer-paper`]: {
          width: drawerWidth,
          boxSizing: "border-box",
          background: "linear-gradient(180deg,#1e3c72,#2a5298)",
          color: "white",
        },
      }}
    >
      <Toolbar />
      <List>
        {menuItems.map((item) => (
  <ListItem
    button
    key={item.text}
    component={Link}
    to={item.path}
    sx={{
      "&:hover": {
        backgroundColor: "rgba(255,255,255,0.2)",
        transition: "0.3s",
      },
      "&.active": {
        backgroundColor: "rgba(255,255,255,0.3)",
        fontWeight: "bold",
      },
    }}
  >
    <ListItemIcon sx={{ color: "white" }}>{item.icon}</ListItemIcon>
    <ListItemText primary={item.text} sx={{ color: "white" }} />
  </ListItem>
))}

      </List>
    </Drawer>
  );
}

export default Sidebar;
