import React, { useState } from "react";
import {
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Menu,
  MenuItem,
  Avatar,
  Box,
  InputBase,
  alpha,
} from "@mui/material";
import { motion } from "framer-motion";
import MenuIcon from "@mui/icons-material/Menu";
import SearchIcon from "@mui/icons-material/Search";

function Header() {
  const [anchorEl, setAnchorEl] = useState(null);

  const handleMenuOpen = (event) => setAnchorEl(event.currentTarget);
  const handleMenuClose = () => setAnchorEl(null);

  return (
    <motion.div
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 80 }}
    >
      <AppBar
        position="fixed"
        sx={{
          background: "linear-gradient(90deg, #1e3c72, #2a5298)",
          boxShadow: "0px 4px 20px rgba(0,0,0,0.2)",
        }}
      >
        <Toolbar sx={{ display: "flex", justifyContent: "space-between" }}>
          {/* Left: Logo */}
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <MenuIcon sx={{ display: { xs: "block", md: "none" }, mr: 1 }} />
            <Typography
              variant="h6"
              sx={{
                fontWeight: "bold",
                letterSpacing: 1,
                cursor: "pointer",
                "&:hover": { color: "#ffeb3b", transition: "0.3s" },
              }}
            >
              AI Exam Evaluator
            </Typography>
          </Box>

          {/* Center: Search */}
          <Box
            sx={{
              display: { xs: "none", md: "flex" },
              alignItems: "center",
              backgroundColor: alpha("#ffffff", 0.15),
              "&:hover": { backgroundColor: alpha("#ffffff", 0.25) },
              borderRadius: 5,
              px: 2,
              py: 0.5,
              width: "40%",
            }}
          >
            <SearchIcon sx={{ mr: 1 }} />
            <InputBase
              placeholder="Search…"
              sx={{ color: "inherit", flex: 1 }}
            />
          </Box>

          {/* Right: Profile */}
          <Box>
            <IconButton onClick={handleMenuOpen} sx={{ p: 0 }}>
              <Avatar
                alt="Profile"
                src="https://i.pravatar.cc/40?img=11"
                sx={{
                  border: "2px solid white",
                  "&:hover": { transform: "scale(1.1)", transition: "0.2s" },
                }}
              />
            </IconButton>
            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={handleMenuClose}
              transformOrigin={{ vertical: "top", horizontal: "right" }}
              anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
            >
              <MenuItem onClick={handleMenuClose}>👤 View Profile</MenuItem>
              <MenuItem onClick={handleMenuClose}>⚙️ Settings</MenuItem>
              <MenuItem onClick={handleMenuClose}>🚪 Logout</MenuItem>
            </Menu>
          </Box>
        </Toolbar>
      </AppBar>
    </motion.div>
  );
}

export default Header;
