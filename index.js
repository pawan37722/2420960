const express = require("express");

const app = express();
const PORT = process.env.PORT || 5000;


////////depo api  
const depo = (req, res, next) => {
    //user verification
    //try 
        //  fetch data store in global variable and send to api
        next(); 
    //catch error
    //    return
};
app.get("/evolution-services/depos", depo, (req, res) => {
  res.json({
        "depots": [
    {
      "ID": 1,
      "MechanicHours": 60
    },
    {
      "ID": 2,
      "MechanicHours": 135
    },
    {
      "ID": 3,
      "MechanicHours": 188
    },
    {
      "ID": 4,
      "MechanicHours": 97
    },
    {
      "ID": 5,
      "MechanicHours": 164
    }
  ]
    }
 );
});

//////  vehicals services 
const vehicals = (req, res, next) => {
    //user verification
    //try 
        next(); 
    //catch error
    //    return
};
app.get("/evolution-services/vehicals", vehicals, (req, res) => {
  res.json({
        "vehicles": [
    {
      "TaskID": "264e638f-1c7a-4d67-9f9c-53f3d1766d37",
      "Duration": 1,
      "Impact": 5
    },
    {
      "TaskID": "73ce9dca-1536-4a7a-9f1e-c67083afad61",
      "Duration": 6,
      "Impact": 2
    },
    {
      "TaskID": "4b6e22ee-b4ed-45a4-a6af-5294b0d69f37",
      "Duration": 1,
      "Impact": 3
    },
    {
      "TaskID": "d6372f32-852b-46a9-8e8c-e730fecc3c22",
      "Duration": 5,
      "Impact": 5
    },
    {
      "TaskID": "ec40b581-bdfc-43e0-a047-871fdafe8167",
      "Duration": 7,
      "Impact": 3
    }
  ]
   }
 );
});

app.listen(PORT);