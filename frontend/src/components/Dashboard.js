import React from "react";
import { Grid, Card, CardContent, Typography, Box } from "@mui/material";
import { motion } from "framer-motion";

function Dashboard() {
  const stats = [
    { label: "Total Evaluations", value: 120 },
    { label: "Average Score", value: "78%" },
    { label: "Students Evaluated", value: 45 },
  ];

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h5" sx={{ mb: 3, fontWeight: "bold" }}>
        Dashboard Overview
      </Typography>
      <Grid container spacing={3}>
        {stats.map((stat, index) => (
          <Grid item xs={12} sm={4} key={index}>
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.2 }}
            >
              <Card
                sx={{
                  p: 2,
                  textAlign: "center",
                  borderRadius: 3,
                  boxShadow: "0px 6px 15px rgba(0,0,0,0.15)",
                  background:
                    "linear-gradient(135deg, #89f7fe 0%, #66a6ff 100%)",
                  color: "white",
                }}
              >
                <CardContent>
                  <Typography variant="h4" fontWeight="bold">
                    {stat.value}
                  </Typography>
                  <Typography variant="subtitle1">{stat.label}</Typography>
                </CardContent>
              </Card>
            </motion.div>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}

export default Dashboard;
