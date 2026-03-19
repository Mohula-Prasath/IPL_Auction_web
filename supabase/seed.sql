-- ============================================================
-- IPL 2026 Complete Player Seed Data
-- All 10 Teams | ~225 Players | Accurate to Official BCCI Squads
-- base_price unit = lakhs (200 = ₹2 Crore)
-- recommended_bid unit = lakhs (e.g., 2100 = ₹21 Crore)
-- ============================================================

TRUNCATE TABLE ipl_players RESTART IDENTITY CASCADE;

INSERT INTO ipl_players (player_name, ipl_team, role, base_price, recommended_bid, auction_order) VALUES

-- ============================================================
-- CHENNAI SUPER KINGS (CSK) — 25 Players
-- ============================================================
('Ruturaj Gaikwad', 'CSK', 'Batsman', 200, 900, 1),
('Rahul Tripathi', 'CSK', 'Batsman', 200, 400, 2),
('Shaik Rasheed', 'CSK', 'Batsman', 200, 250, 3),
('Andre Siddharth', 'CSK', 'Batsman', 200, 200, 4),
('MS Dhoni', 'CSK', 'Wicket-keeper', 200, 700, 5),
('Devon Conway', 'CSK', 'Wicket-keeper', 200, 600, 6),
('Vansh Bedi', 'CSK', 'Wicket-keeper', 200, 200, 7),
('Ravindra Jadeja', 'CSK', 'All-rounder', 200, 1800, 8),
('Shivam Dube', 'CSK', 'All-rounder', 200, 700, 9),
('Ravichandran Ashwin', 'CSK', 'All-rounder', 200, 900, 10),
('Sam Curran', 'CSK', 'All-rounder', 200, 1000, 11),
('Rachin Ravindra', 'CSK', 'All-rounder', 200, 600, 12),
('Deepak Hooda', 'CSK', 'All-rounder', 200, 350, 13),
('Vijay Shankar', 'CSK', 'All-rounder', 200, 250, 14),
('Anshul Kamboj', 'CSK', 'All-rounder', 200, 250, 15),
('Jamie Overton', 'CSK', 'All-rounder', 200, 300, 16),
('Ramakrishna Ghosh', 'CSK', 'All-rounder', 200, 200, 17),
('Matheesha Pathirana', 'CSK', 'Bowler', 200, 1300, 18),
('Khaleel Ahmed', 'CSK', 'Bowler', 200, 400, 19),
('Noor Ahmad', 'CSK', 'Bowler', 200, 500, 20),
('Mukesh Choudhary', 'CSK', 'Bowler', 200, 250, 21),
('Kamlesh Nagarkoti', 'CSK', 'Bowler', 200, 200, 22),
('Nathan Ellis', 'CSK', 'Bowler', 200, 250, 23),
('Shreyas Gopal', 'CSK', 'Bowler', 200, 250, 24),
('Gurjapneet Singh', 'CSK', 'Bowler', 200, 200, 25),

-- ============================================================
-- DELHI CAPITALS (DC) — 22 Players
-- ============================================================
('Axar Patel', 'DC', 'All-rounder', 200, 1600, 26),
('KL Rahul', 'DC', 'Wicket-keeper', 200, 1400, 27),
('Jake Fraser-McGurk', 'DC', 'Batsman', 200, 900, 28),
('Faf du Plessis', 'DC', 'Batsman', 200, 600, 29),
('Harry Brook', 'DC', 'Batsman', 200, 800, 30),
('Karun Nair', 'DC', 'Batsman', 200, 300, 31),
('Abhishek Porel', 'DC', 'Wicket-keeper', 200, 300, 32),
('Tristan Stubbs', 'DC', 'Wicket-keeper', 200, 400, 33),
('Donavan Ferreira', 'DC', 'Wicket-keeper', 200, 250, 34),
('Kuldeep Yadav', 'DC', 'Bowler', 200, 1000, 35),
('Mitchell Starc', 'DC', 'Bowler', 200, 1200, 36),
('Mohit Sharma', 'DC', 'Bowler', 200, 400, 37),
('T. Natarajan', 'DC', 'Bowler', 200, 350, 38),
('Mukesh Kumar', 'DC', 'Bowler', 200, 300, 39),
('Dushmantha Chameera', 'DC', 'Bowler', 200, 300, 40),
('Ashutosh Sharma', 'DC', 'All-rounder', 200, 350, 41),
('Sameer Rizvi', 'DC', 'All-rounder', 200, 300, 42),
('Vipraj Nigam', 'DC', 'All-rounder', 200, 200, 43),
('Ajay Mandal', 'DC', 'All-rounder', 200, 200, 44),
('Darshan Nalkande', 'DC', 'All-rounder', 200, 200, 45),
('Madhav Tiwari', 'DC', 'All-rounder', 200, 200, 46),
('Manvanth Kumar', 'DC', 'All-rounder', 200, 200, 47),

-- ============================================================
-- GUJARAT TITANS (GT) — 25 Players
-- ============================================================
('Shubman Gill', 'GT', 'Batsman', 200, 1600, 48),
('Sai Sudharsan', 'GT', 'Batsman', 200, 800, 49),
('Shahrukh Khan', 'GT', 'Batsman', 200, 300, 50),
('Jos Buttler', 'GT', 'Wicket-keeper', 200, 1400, 51),
('Anuj Rawat', 'GT', 'Wicket-keeper', 200, 250, 52),
('Kumar Khushagra', 'GT', 'Wicket-keeper', 200, 200, 53),
('Rashid Khan', 'GT', 'Bowler', 200, 2000, 54),
('Mohammed Siraj', 'GT', 'Bowler', 200, 1200, 55),
('Kagiso Rabada', 'GT', 'Bowler', 200, 1000, 56),
('Prasidh Krishna', 'GT', 'Bowler', 200, 600, 57),
('Gerald Coetzee', 'GT', 'Bowler', 200, 400, 58),
('R. Sai Kishore', 'GT', 'Bowler', 200, 350, 59),
('Gurnoor Brar', 'GT', 'Bowler', 200, 200, 60),
('Ishant Sharma', 'GT', 'Bowler', 200, 200, 61),
('Kulwant Kejroliya', 'GT', 'Bowler', 200, 200, 62),
('Washington Sundar', 'GT', 'All-rounder', 200, 700, 63),
('Rahul Tewatia', 'GT', 'All-rounder', 200, 500, 64),
('Nishant Sindhu', 'GT', 'All-rounder', 200, 250, 65),
('Glenn Phillips', 'GT', 'All-rounder', 200, 500, 66),
('Mahipal Lomror', 'GT', 'All-rounder', 200, 250, 67),
('Jayant Yadav', 'GT', 'All-rounder', 200, 250, 68),
('Sherfane Rutherford', 'GT', 'All-rounder', 200, 300, 69),
('Manav Suthar', 'GT', 'All-rounder', 200, 200, 70),
('Karim Janat', 'GT', 'All-rounder', 200, 200, 71),
('Arshad Khan', 'GT', 'All-rounder', 200, 200, 72),

-- ============================================================
-- KOLKATA KNIGHT RIDERS (KKR) — 22 Players
-- ============================================================
('Sunil Narine', 'KKR', 'All-rounder', 200, 1300, 73),
('Andre Russell', 'KKR', 'All-rounder', 200, 1200, 74),
('Venkatesh Iyer', 'KKR', 'All-rounder', 200, 800, 75),
('Rinku Singh', 'KKR', 'Batsman', 200, 700, 76),
('Quinton de Kock', 'KKR', 'Wicket-keeper', 200, 800, 77),
('Rahmanullah Gurbaz', 'KKR', 'Wicket-keeper', 200, 600, 78),
('Ajinkya Rahane', 'KKR', 'Batsman', 200, 300, 79),
('Rovman Powell', 'KKR', 'Batsman', 200, 350, 80),
('Angkrish Raghuvanshi', 'KKR', 'Batsman', 200, 250, 81),
('Manish Pandey', 'KKR', 'Batsman', 200, 250, 82),
('Luvnith Sisodiya', 'KKR', 'Batsman', 200, 200, 83),
('Varun Chakravarthy', 'KKR', 'Bowler', 200, 1000, 84),
('Harshit Rana', 'KKR', 'Bowler', 200, 600, 85),
('Anrich Nortje', 'KKR', 'Bowler', 200, 700, 86),
('Spencer Johnson', 'KKR', 'Bowler', 200, 400, 87),
('Vaibhav Arora', 'KKR', 'Bowler', 200, 300, 88),
('Mayank Markande', 'KKR', 'Bowler', 200, 250, 89),
('Umran Malik', 'KKR', 'Bowler', 200, 350, 90),
('Moeen Ali', 'KKR', 'All-rounder', 200, 500, 91),
('Ramandeep Singh', 'KKR', 'All-rounder', 200, 300, 92),
('Anukul Roy', 'KKR', 'All-rounder', 200, 200, 93),
('Tripurana Vijay', 'KKR', 'All-rounder', 200, 200, 94),

-- ============================================================
-- LUCKNOW SUPER GIANTS (LSG) — 22 Players
-- ============================================================
('Rishabh Pant', 'LSG', 'Wicket-keeper', 200, 2700, 95),
('Nicholas Pooran', 'LSG', 'Wicket-keeper', 200, 1000, 96),
('Mitchell Marsh', 'LSG', 'All-rounder', 200, 900, 97),
('David Miller', 'LSG', 'Batsman', 200, 700, 98),
('Aiden Markram', 'LSG', 'Batsman', 200, 600, 99),
('Ayush Badoni', 'LSG', 'Batsman', 200, 400, 100),
('Ravi Bishnoi', 'LSG', 'Bowler', 200, 700, 101),
('Mayank Yadav', 'LSG', 'Bowler', 200, 900, 102),
('Avesh Khan', 'LSG', 'Bowler', 200, 400, 103),
('Akash Deep', 'LSG', 'Bowler', 200, 500, 104),
('Shamar Joseph', 'LSG', 'Bowler', 200, 400, 105),
('Mohsin Khan', 'LSG', 'Bowler', 200, 350, 106),
('Matthew Breetzke', 'LSG', 'Wicket-keeper', 200, 300, 107),
('Himmat Singh', 'LSG', 'Wicket-keeper', 200, 200, 108),
('Aryan Juyal', 'LSG', 'Batsman', 200, 200, 109),
('Shahbaz Ahmed', 'LSG', 'All-rounder', 200, 350, 110),
('Abdul Samad', 'LSG', 'All-rounder', 200, 300, 111),
('Arshin Kulkarni', 'LSG', 'All-rounder', 200, 200, 112),
('Yuvraj Choudhary', 'LSG', 'All-rounder', 200, 200, 113),
('Rajvardhan Hangargekar', 'LSG', 'Bowler', 200, 200, 114),
('Digvesh Singh', 'LSG', 'Bowler', 200, 200, 115),
('Akash Singh', 'LSG', 'Bowler', 200, 200, 116),

-- ============================================================
-- MUMBAI INDIANS (MI) — 23 Players
-- ============================================================
('Jasprit Bumrah', 'MI', 'Bowler', 200, 2000, 117),
('Rohit Sharma', 'MI', 'Batsman', 200, 1600, 118),
('Suryakumar Yadav', 'MI', 'Batsman', 200, 1600, 119),
('Hardik Pandya', 'MI', 'All-rounder', 200, 1500, 120),
('Tilak Varma', 'MI', 'Batsman', 200, 900, 121),
('Trent Boult', 'MI', 'Bowler', 200, 700, 122),
('Will Jacks', 'MI', 'All-rounder', 200, 700, 123),
('Ryan Rickelton', 'MI', 'Wicket-keeper', 200, 500, 124),
('Deepak Chahar', 'MI', 'Bowler', 200, 400, 125),
('Naman Dhir', 'MI', 'All-rounder', 200, 350, 126),
('Mitchell Santner', 'MI', 'All-rounder', 200, 400, 127),
('Mujeeb ur Rahman', 'MI', 'Bowler', 200, 400, 128),
('Karn Sharma', 'MI', 'Bowler', 200, 250, 129),
('Robin Minz', 'MI', 'Wicket-keeper', 200, 200, 130),
('Shrijith Krishnan', 'MI', 'Wicket-keeper', 200, 200, 131),
('Bevon Jacobs', 'MI', 'Batsman', 200, 250, 132),
('Raj Bawa', 'MI', 'All-rounder', 200, 250, 133),
('Arjun Tendulkar', 'MI', 'All-rounder', 200, 200, 134),
('Lizaad Williams', 'MI', 'Bowler', 200, 250, 135),
('Reece Topley', 'MI', 'Bowler', 200, 300, 136),
('Ashwani Kumar', 'MI', 'Bowler', 200, 200, 137),
('Vignesh Puthur', 'MI', 'All-rounder', 200, 200, 138),
('Satyanarayan Raju', 'MI', 'Bowler', 200, 200, 139),

-- ============================================================
-- PUNJAB KINGS (PBKS) — 25 Players
-- ============================================================
('Shreyas Iyer', 'PBKS', 'Batsman', 200, 2675, 140),
('Arshdeep Singh', 'PBKS', 'Bowler', 200, 1400, 141),
('Glenn Maxwell', 'PBKS', 'All-rounder', 200, 1100, 142),
('Marcus Stoinis', 'PBKS', 'All-rounder', 200, 800, 143),
('Prabhsimran Singh', 'PBKS', 'Wicket-keeper', 200, 600, 144),
('Josh Inglis', 'PBKS', 'Wicket-keeper', 200, 650, 145),
('Shashank Singh', 'PBKS', 'Batsman', 200, 600, 146),
('Marco Jansen', 'PBKS', 'All-rounder', 200, 700, 147),
('Lockie Ferguson', 'PBKS', 'Bowler', 200, 500, 148),
('Nehal Wadhera', 'PBKS', 'Batsman', 200, 400, 149),
('Priyansh Arya', 'PBKS', 'Batsman', 200, 350, 150),
('Musheer Khan', 'PBKS', 'All-rounder', 200, 400, 151),
('Azmatullah Omarzai', 'PBKS', 'All-rounder', 200, 400, 152),
('Aaron Hardie', 'PBKS', 'All-rounder', 200, 350, 153),
('Harpreet Brar', 'PBKS', 'All-rounder', 200, 300, 154),
('Vishnu Vinod', 'PBKS', 'Wicket-keeper', 200, 200, 155),
('Harnoor Singh Pannu', 'PBKS', 'Batsman', 200, 200, 156),
('Pyla Avinash', 'PBKS', 'Batsman', 200, 200, 157),
('Yash Thakur', 'PBKS', 'Bowler', 200, 250, 158),
('Vijaykumar Vyshak', 'PBKS', 'Bowler', 200, 300, 159),
('Xavier Bartlett', 'PBKS', 'Bowler', 200, 250, 160),
('Kuldeep Sen', 'PBKS', 'Bowler', 200, 200, 161),
('Suryansh Shedge', 'PBKS', 'All-rounder', 200, 200, 162),
('Harpreet Singh Bhatia', 'PBKS', 'All-rounder', 200, 200, 163),
('Yudhvir Singh', 'PBKS', 'Bowler', 200, 200, 164),

-- ============================================================
-- RAJASTHAN ROYALS (RR) — 20 Players
-- ============================================================
('Yashasvi Jaiswal', 'RR', 'Batsman', 200, 1800, 165),
('Sanju Samson', 'RR', 'Wicket-keeper', 200, 1800, 166),
('Riyan Parag', 'RR', 'All-rounder', 200, 900, 167),
('Wanindu Hasaranga', 'RR', 'All-rounder', 200, 700, 168),
('Jofra Archer', 'RR', 'Bowler', 200, 1600, 169),
('Shimron Hetmyer', 'RR', 'Batsman', 200, 600, 170),
('Dhruv Jurel', 'RR', 'Wicket-keeper', 200, 700, 171),
('Fazalhaq Farooqi', 'RR', 'Bowler', 200, 600, 172),
('Maheesh Theekshana', 'RR', 'Bowler', 200, 500, 173),
('Sandeep Sharma', 'RR', 'Bowler', 200, 350, 174),
('Tushar Deshpande', 'RR', 'Bowler', 200, 300, 175),
('Nitish Rana', 'RR', 'All-rounder', 200, 400, 176),
('Vaibhav Suryavanshi', 'RR', 'Batsman', 200, 600, 177),
('Shubham Dubey', 'RR', 'Batsman', 200, 250, 178),
('Kumar Kartikeya', 'RR', 'Bowler', 200, 250, 179),
('Kwena Maphaka', 'RR', 'Bowler', 200, 300, 180),
('Akash Madhwal', 'RR', 'Bowler', 200, 350, 181),
('Yudhvir Charak', 'RR', 'Bowler', 200, 200, 182),
('Ashok Sharma', 'RR', 'Bowler', 200, 200, 183),
('Kunal Rathore', 'RR', 'Wicket-keeper', 200, 200, 184),

-- ============================================================
-- ROYAL CHALLENGERS BENGALURU (RCB) — 22 Players
-- ============================================================
('Virat Kohli', 'RCB', 'Batsman', 200, 2100, 185),
('Rajat Patidar', 'RCB', 'Batsman', 200, 1100, 186),
('Liam Livingstone', 'RCB', 'All-rounder', 200, 900, 187),
('Phil Salt', 'RCB', 'Wicket-keeper', 200, 1200, 188),
('Tim David', 'RCB', 'Batsman', 200, 800, 189),
('Krunal Pandya', 'RCB', 'All-rounder', 200, 700, 190),
('Josh Hazlewood', 'RCB', 'Bowler', 200, 1200, 191),
('Bhuvneshwar Kumar', 'RCB', 'Bowler', 200, 600, 192),
('Devdutt Padikkal', 'RCB', 'Batsman', 200, 500, 193),
('Jacob Bethell', 'RCB', 'All-rounder', 200, 700, 194),
('Romario Shephard', 'RCB', 'All-rounder', 200, 350, 195),
('Lungi Ngidi', 'RCB', 'Bowler', 200, 400, 196),
('Nuwan Thushara', 'RCB', 'Bowler', 200, 350, 197),
('Yash Dayal', 'RCB', 'Bowler', 200, 350, 198),
('Jitesh Sharma', 'RCB', 'Wicket-keeper', 200, 300, 199),
('Swapnil Singh', 'RCB', 'All-rounder', 200, 250, 200),
('Manoj Bhandage', 'RCB', 'All-rounder', 200, 200, 201),
('Mohit Rathee', 'RCB', 'All-rounder', 200, 200, 202),
('Suyash Sharma', 'RCB', 'Bowler', 200, 250, 203),
('Rasikh Dar', 'RCB', 'Bowler', 200, 200, 204),
('Abhinandan Singh', 'RCB', 'Bowler', 200, 200, 205),
('Swastik Chikara', 'RCB', 'Batsman', 200, 200, 206),

-- ============================================================
-- SUNRISERS HYDERABAD (SRH) — 20 Players
-- ============================================================
('Pat Cummins', 'SRH', 'All-rounder', 200, 1800, 207),
('Heinrich Klaasen', 'SRH', 'Wicket-keeper', 200, 2300, 208),
('Travis Head', 'SRH', 'Batsman', 200, 1400, 209),
('Abhishek Sharma', 'SRH', 'All-rounder', 200, 1000, 210),
('Ishan Kishan', 'SRH', 'Wicket-keeper', 200, 800, 211),
('Nitish Reddy', 'SRH', 'All-rounder', 200, 800, 212),
('Mohammed Shami', 'SRH', 'Bowler', 200, 1000, 213),
('Harshal Patel', 'SRH', 'Bowler', 200, 600, 214),
('Adam Zampa', 'SRH', 'Bowler', 200, 500, 215),
('Brydon Carse', 'SRH', 'Bowler', 200, 400, 216),
('Kamindu Mendis', 'SRH', 'All-rounder', 200, 500, 217),
('Abhinav Manohar', 'SRH', 'Batsman', 200, 350, 218),
('Rahul Chahar', 'SRH', 'Bowler', 200, 350, 219),
('Jaydev Unadkat', 'SRH', 'Bowler', 200, 300, 220),
('Simarjeet Singh', 'SRH', 'Bowler', 200, 200, 221),
('Zeeshan Ansari', 'SRH', 'Bowler', 200, 200, 222),
('Atharva Taide', 'SRH', 'Batsman', 200, 200, 223),
('Aniket Verma', 'SRH', 'Batsman', 200, 200, 224),
('Ehsan Malinga', 'SRH', 'Bowler', 200, 200, 225),
('Sachin Baby', 'SRH', 'Batsman', 200, 200, 226);

-- ============================================================
-- SUMMARY
-- CSK:  25 players (rows 1–25)
-- DC:   22 players (rows 26–47)
-- GT:   25 players (rows 48–72)
-- KKR:  22 players (rows 73–94)
-- LSG:  22 players (rows 95–116)
-- MI:   23 players (rows 117–139)
-- PBKS: 25 players (rows 140–164)
-- RR:   20 players (rows 165–184)
-- RCB:  22 players (rows 185–206)
-- SRH:  20 players (rows 207–226)
-- TOTAL: 226 players
-- ============================================================