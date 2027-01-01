import requests, json, os, datetime, math, numpy as np, shutil
import time
from datetime import datetime as dt

api_url = 'https://api.jolpi.ca/ergast/f1'
# api_url = 'http://ergast.com/api/f1'
current_year = datetime.date.today().year

import sys as _sys
_sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from update_race_names import canonical_race_name

DRIVER_DEFAULTS = {
    "rafael_camara": {
        "permanentNumber": "50",
        "code": "CAM",
        "url": "https://en.wikipedia.org/wiki/Rafael_C%C3%A2mara",
        "dateOfBirth": "2005-05-05",
        "nationality": "Brazilian",
    },
}

def enrich_driver(driver_obj, number=""):
    if not isinstance(driver_obj, dict):
        return driver_obj
    driver_id = driver_obj.get("driverId", "")
    family_lower = driver_obj.get("familyName", "").lower()
    defaults = DRIVER_DEFAULTS.get(driver_id) or (
        DRIVER_DEFAULTS["rafael_camara"] if family_lower in ("camara", "câmara") else None
    )
    if defaults:
        for k, v in defaults.items():
            if not driver_obj.get(k):
                driver_obj[k] = v
    if not driver_obj.get("code") and driver_obj.get("familyName"):
        driver_obj["code"] = driver_obj["familyName"][:3].upper()
    if not driver_obj.get("permanentNumber") and number:
        driver_obj["permanentNumber"] = str(number)
    return driver_obj

def safe_get(url, timeout=10, **kwargs):
    try:
        return requests.get(url, timeout=timeout, **kwargs)
    except requests.exceptions.RequestException as e:
        print(f"API Request failed: {e}")
        class DummyResponse:
            status_code = 500
            headers = {}
            def json(self): return {}
        return DummyResponse()

class NpEncoder(json.JSONEncoder):
    def default(self, obj):
        if isinstance(obj, np.integer):
            return int(obj)
        if isinstance(obj, np.floating):
            return float(obj)
        if isinstance(obj, np.ndarray):
            return obj.tolist()
        return super(NpEncoder, self).default(obj)

def update_constructors():
    season = current_year
    response = safe_get(f'{api_url}/{season}/constructors.json')
    if response.status_code==200:
        responsedata = response.json()
        constructors = responsedata["MRData"]["ConstructorTable"]["Constructors"]
        # print(constructors)
        # apx = {
        #     "constructorId": "apx",
        #     "url": "https://en.wikipedia.org/wiki/Untitled_Joseph_Kosinski_film",
        #     "name": "APXGP",
        #     "nationality": "American"
        # }
        # constructors.append(apx)
        os.makedirs('constructors', exist_ok=True)
        with open(f'constructors/{season}.json', 'w', encoding='utf-8') as file:
            json.dump(constructors, file, ensure_ascii=False, indent=4)
        print("Constructors updated successfully!")
    else:
        print(response.status_code)

def update_constructor_drivers():
    season = current_year

    with open(f'constructors/{current_year}.json', 'r', encoding='utf-8-sig') as file:
        data = json.load(file)

    active_drivers = set()
    for filename in [f'{current_year}/results.json', f'{current_year}/qualifying.json', f'{current_year}/sprint.json']:
        try:
            with open(filename, 'r', encoding='utf-8-sig') as f:
                r_data = json.load(f)
                for race in r_data:
                    results_list = race.get("Results", []) + race.get("QualifyingResults", []) + race.get("SprintResults", [])
                    for res in results_list:
                        driver_id = res.get("Driver", {}).get("driverId")
                        if driver_id:
                            active_drivers.add(driver_id)
        except Exception:
            pass

    def fetchDrivers(team):
        print(team)
        response = safe_get(f'{api_url}/{season}/constructors/{team}/drivers.json')
        if response.status_code == 200:
            responsedata = response.json()
            drivers = [enrich_driver(d) for d in responsedata["MRData"]["DriverTable"]["Drivers"]]
            
            if active_drivers:
                filtered = [d for d in drivers if d.get("driverId") in active_drivers]
                if filtered:
                    drivers = filtered

            # Ensure the directory exists
            folder_path = f'constructors/{season}'
            if not os.path.exists(folder_path):
                os.makedirs(folder_path)
            # Write the file in the folder
            with open(f'{folder_path}/{team}.json', 'w', encoding='utf-8') as file:
                json.dump(drivers, file, ensure_ascii=False, indent=4)
        else:
            print(response.status_code)

    for team in data:
        if team["constructorId"]!="apx":
            fetchDrivers(team["constructorId"])

    print("Constructor drivers updated successfully!")

def update_driverData():
    import os
    import datetime
    import json
    import requests

    input_directory = 'drivers/'
    output_directory = 'drivers2/'
    if not os.path.exists(output_directory):
        os.makedirs(output_directory)

    # 1. Fetch all races results
    try:
        with open(f'{current_year}/results.json', 'r', encoding='utf-8-sig') as f:
            races = json.load(f)
    except Exception:
        url_results = f'{api_url}/current/results.json?limit=1000'
        resp_results = safe_get(url_results)
        if resp_results.status_code != 200:
            print("Failed to fetch results")
            return
        races = resp_results.json()["MRData"]["RaceTable"]["Races"]

    # 2. Fetch all qualifying results
    try:
        with open(f'{current_year}/qualifying.json', 'r', encoding='utf-8-sig') as f:
            quali_races = json.load(f)
    except Exception:
        url_quali = f'{api_url}/current/qualifying.json?limit=1000'
        resp_quali = safe_get(url_quali)
        quali_races = []
        if resp_quali.status_code == 200:
            quali_races = resp_quali.json()["MRData"]["RaceTable"]["Races"]

    # 3. Fetch driver standings
    standings_by_round = {}
    standings_list = []
    try:
        with open(f'races/{current_year}/driverStandings.json', 'r', encoding='utf-8-sig') as f:
            standings_data = json.load(f)
        standings_by_round = standings_data if isinstance(standings_data, dict) else {}
        round_keys = [int(k) for k in standings_by_round if str(k).isdigit()]
        if round_keys:
            # Latest round = highest numeric key (ignores the 'latest' alias)
            standings_list = standings_by_round[str(max(round_keys))]
        else:
            print("Local driverStandings.json has no round entries yet; checking API")
    except Exception as e:
        print(f"Local driverStandings unavailable ({e}); falling back to API")

    if not standings_list:
        try:
            url_standings = f'{api_url}/current/driverStandings.json?limit=1000'
            resp_standings = safe_get(url_standings)
            if resp_standings.status_code == 200:
                lists = resp_standings.json().get("MRData", {}).get("StandingsTable", {}).get("StandingsLists", [])
                if lists:
                    standings_list = lists[0].get("DriverStandings", [])
        except Exception as e:
            print(f"API driverStandings unavailable ({e}); continuing with empty standings")

    if not races:
        print(f"No race results for {current_year} yet; skipping driver data update.")
        return

    drivers_data = {}
    reset_seasons = set()  # (driverId, season) pairs whose race-keyed data has been cleared

    races = sorted(races, key=lambda r: (str(r.get("season", "")), int(r.get("round", 0) or 0)))

    for race in races:
        season = race["season"]
        round = race["round"]
        circuit = race.get("Circuit", {}) or {}
        raceName = canonical_race_name(race["raceName"], season, circuit.get("circuitId", ""), circuit.get("Location", {}).get("locality", ""))
        results = race["Results"]

        quali_race = next((r for r in quali_races if r["round"] == round), None)

        def get_driver_id(driver_obj):
            driver_id = driver_obj.get("driverId")
            if not driver_id:
                code = driver_obj.get("code", "")
                if code == "VER": return "max_verstappen"
                elif code == "LIN": return "arvid_lindblad"
                elif code == "BEA": return "bearman"
                elif code == "ANT": return "antonelli"
                elif code == "BOR": return "bortoleto"
                elif code == "HAD": return "hadjar"
                elif code == "COL": return "colapinto"
                elif code == "LAW": return "lawson"
                elif code == "PER": return "perez"
                elif code == "HUL": return "hulkenberg"
                elif code == "CAM": return "rafael_camara"
                else: return driver_obj.get("familyName", "").lower().replace(' ', '_')
            return driver_id

        for result in results:
            driver_obj = result.get("Driver", {})
            driverId = get_driver_id(driver_obj)


            if driverId not in drivers_data:
                input_file = os.path.join(input_directory, f'{driverId}.json')
                if os.path.exists(input_file):
                    with open(input_file, 'r', encoding='utf-8-sig') as file:
                        drivers_data[driverId] = json.load(file)
                else:
                    drivers_data[driverId] = {
                        "driverId": driverId,
                        "driverCode": result["Driver"].get("code", ""),
                        "driverNumber": result["Driver"].get("permanentNumber", ""),
                        "lastUpdate": "",
                        "totalWins": 0,
                        "totalPodiums": 0,
                        "totalPoles": 0,
                        "totalDNFs": 0,
                        "seasonWins": {},
                        "seasonPodiums": {},
                        "seasonPoles": {},
                        "seasonDNFs": {},
                        "poles": {},
                        "podiums": {},
                        "DNFs": {},
                        "fastLaps": {},
                        "finalStandings": {},
                        "posAfterRace": {},
                        "racePosition": {},
                        "qualiPosition": {},
                        "driverQualifyingTimes": {},
                        "consistency": {},
                        "peakSeason": {},
                        "avgRacePositions": {},
                        "avgQualiPositions": {},
                        "rates": {},
                        "winRate": 0.0,
                        "podiumRate": 0.0,
                        "poleRate": 0.0,
                        "dnfRate": 0.0,
                        "ptwConRate": {},
                        "positionsGainLost": {}
                    }

            data = drivers_data[driverId]
            data["lastUpdate"] = datetime.datetime.now().isoformat()

            # Ensure keys exist for the new season
            if season not in data["seasonWins"]: data["seasonWins"][season] = 0
            if season not in data["seasonPodiums"]: data["seasonPodiums"][season] = 0
            if season not in data["seasonPoles"]: data["seasonPoles"][season] = 0
            if season not in data["seasonDNFs"]: data["seasonDNFs"][season] = 0
            if season not in data["fastLaps"]: data["fastLaps"][season] = {}
            if season not in data["DNFs"]: data["DNFs"][season] = {}
            if season not in data["podiums"]: data["podiums"][season] = {}
            if season not in data["racePosition"]: data["racePosition"][season] = {"year": season, "positions": {}}
            if season not in data["qualiPosition"]: data["qualiPosition"][season] = {"year": season, "positions": {}}
            if season not in data["driverQualifyingTimes"]: data["driverQualifyingTimes"][season] = {"year": season, "QualiTimes": {}}
            if season not in data["finalStandings"]: data["finalStandings"][season] = {"year": season, "position": "40", "points": "0"}
            if season not in data["posAfterRace"]: data["posAfterRace"][season] = {"year": season, "pos": {}}
            if season not in data["poles"]: data["poles"][season] = []

            # Rebuild this season's race-keyed data from scratch so stale/duplicate race names are dropped
            # and races stay in round order
            if (driverId, season) not in reset_seasons:
                reset_seasons.add((driverId, season))
                data["fastLaps"][season] = {}
                data["DNFs"][season] = {}
                data["podiums"][season] = {}
                data["racePosition"][season] = {"year": season, "positions": {}}
                data["qualiPosition"][season] = {"year": season, "positions": {}}
                data["driverQualifyingTimes"][season] = {"year": season, "QualiTimes": {}}
                data["posAfterRace"][season] = {"year": season, "pos": {}}
                data["poles"][season] = []
                data["seasonPoles"][season] = 0

            # Update DNF, Podium, and Win Data
            if not (result.get("status", "Finished") == "Finished" or '+' in result.get("status", "Finished")):
                data["DNFs"][season][raceName] = result.get("status", "Finished")
            data["seasonDNFs"][season] = len(data["DNFs"][season].keys())
            data["totalDNFs"] = sum(data["seasonDNFs"].values())

            if result["position"] in ["1", "2", "3"]:
                data["podiums"][season][raceName] = result["position"]
            data["seasonPodiums"][season] = len(data["podiums"][season].keys())
            data["totalPodiums"] = sum(data["seasonPodiums"].values())

            if "FastestLap" in result:
                data["fastLaps"][season][raceName] = result["FastestLap"]["Time"]["time"]
            else:
                data["fastLaps"][season][raceName] = -1

            data["racePosition"][season]["positions"][raceName] = result["position"]

            data["seasonWins"][season] = list(data["racePosition"][season]["positions"].values()).count("1")
            data["totalWins"] = sum(data["seasonWins"].values())

            # Qualifying & Grid Fallback
            qualifying = None
            if quali_race:
                qr_list = quali_race.get("QualifyingResults", [])
                qualifying = next((q for q in qr_list if get_driver_id(q.get("Driver", {})) == driverId), None)
            
            grid_pos = result.get("grid")
            if (grid_pos is None or grid_pos == "null" or grid_pos == "") and qualifying:
                grid_pos = qualifying.get("position")

            data["qualiPosition"][season]["positions"][raceName] = grid_pos

            # Driver Standing
            driverStanding = next((s for s in standings_list if get_driver_id(s.get("Driver", {})) == driverId), None)
            if driverStanding:
                data["finalStandings"][season]["position"] = driverStanding.get("position", "40")
                data["finalStandings"][season]["points"] = driverStanding["points"]
                data["posAfterRace"][season]["pos"][raceName] = {"points": int(driverStanding["points"])}
            round_standings = standings_by_round.get(str(round)) if str(season) == str(current_year) else None
            if isinstance(round_standings, list):
                rs = next((s for s in round_standings if get_driver_id(s.get("Driver", {})) == driverId), None)
                if rs:
                    data["posAfterRace"][season]["pos"][raceName] = {"points": int(float(rs.get("points", 0)))}

            # Process remaining Qualifying data
            if qualifying:
                if qualifying["position"] == "1":
                    if raceName not in data["poles"][season]:
                        data["poles"][season].append(raceName)
                data["seasonPoles"][season] = len(data["poles"][season])
                data["totalPoles"] = sum(data["seasonPoles"].values())
                val1 = qualifying.get("Q1", "N/A")
                val2 = qualifying.get("Q2", "N/A")
                val3 = qualifying.get("Q3", "N/A")
                data["driverQualifyingTimes"][season]["QualiTimes"][raceName] = [val1, val2, val3]

    # Save all updated data
    for driverId, data in drivers_data.items():
        output_file = os.path.join(output_directory, f'{driverId}.json')
        with open(output_file, "w", encoding='utf-8') as f:
            json.dump(data, f, indent=4, ensure_ascii=False)
        print(f"Updated {output_file}")

    print("Driver Data updated successfully!")

def analyse_driverData():
    input_directory = 'drivers2/'
    output_directory = 'drivers2/'

    if not os.path.exists(output_directory):
        os.makedirs(output_directory)

    json_files = [f for f in os.listdir(input_directory) if f.endswith('.json')]

    def calculate_consistency(metric):
        mean = np.mean(metric)
        std_dev = np.std(metric)
        cv = std_dev / mean if mean !=0 else 0
        return mean, std_dev, cv

    def find_peak_season(metric, seasons):
        peak_value = np.max(metric)
        peak_season = seasons[np.argmax(metric)]
        if peak_value == 0:
            return "No peak season", 0
        return peak_season, peak_value

    def calculate_positions_gained_lost(seasons, race_positions, quali_positions):
        positions_gained_lost = {}
        for season in seasons:
            positions_gained_lost[season] = {}
            for race in race_positions[season]['positions']:
                if race in quali_positions[season]['positions']:
                    race_pos = race_positions[season]['positions'][race]
                    quali_pos = quali_positions[season]['positions'][race]
                    if quali_pos is not None and race_pos is not None:
                        positions_gained_lost[season][race] = int(quali_pos) - int(race_pos)
        return positions_gained_lost

    def average_positions_gained_lost(seasons, positions_gained_lost):
        avg_positions_gained_lost = {}
        for season in seasons:
            gains_losses = list(positions_gained_lost[season].values())
            avg_positions_gained_lost[season] = np.mean(gains_losses) if gains_losses else 0
        return avg_positions_gained_lost

    def replace_nan_with_minus_one(d):
        def replace_nan(x):
            if isinstance(x, dict):
                return {k: replace_nan(v) for k, v in x.items()}
            elif isinstance(x, list):
                return [replace_nan(i) for i in x]
            elif isinstance(x, float) and math.isnan(x):
                return -1
            else:
                return x

        new_d = replace_nan(d)
        
        new_d = {(k if not (isinstance(k, float) and math.isnan(k)) else -1): v for k, v in new_d.items()}
        
        return new_d

    def convert_np_int_to_int(d):
        for key, value in d.items():
            if isinstance(value, np.int32):
                d[key] = int(value)
            elif isinstance(value, dict):
                convert_np_int_to_int(value)

    def process(input_file):
        with open(input_file, 'r', encoding='utf-8-sig') as file:
            raw = file.read().strip()
        if not raw:
            return None
        data = json.loads(raw)
        if(data):
            seasons = sorted(data['seasonWins'].keys())

            # Ensure all seasons have entries in dictionaries that process() expects
            for season in seasons:
                if 'finalStandings' not in data: data['finalStandings'] = {}
                if season not in data['finalStandings']:
                    data['finalStandings'][season] = {"year": season, "position": "40", "points": "0"}
                if 'seasonWins' not in data: data['seasonWins'] = {}
                if season not in data['seasonWins']: data['seasonWins'][season] = 0
                if 'seasonPodiums' not in data: data['seasonPodiums'] = {}
                if season not in data['seasonPodiums']: data['seasonPodiums'][season] = 0
                if 'seasonPoles' not in data: data['seasonPoles'] = {}
                if season not in data['seasonPoles']: data['seasonPoles'][season] = 0
                if 'seasonDNFs' not in data: data['seasonDNFs'] = {}
                if season not in data['seasonDNFs']: data['seasonDNFs'][season] = 0
                if 'racePosition' not in data: data['racePosition'] = {}
                if season not in data['racePosition']: data['racePosition'][season] = {"year": season, "positions": {}}
                if 'qualiPosition' not in data: data['qualiPosition'] = {}
                if season not in data['qualiPosition']: data['qualiPosition'][season] = {"year": season, "positions": {}}
                if 'poles' not in data: data['poles'] = {}
                if season not in data['poles']: data['poles'][season] = []

            wins_per_season = [data['seasonWins'][season] for season in seasons]
            podiums_per_season = [data['seasonPodiums'][season] for season in seasons]
            poles_per_season = [data['seasonPoles'][season] for season in seasons]
            dnfs_per_season = [data['seasonDNFs'][season] for season in seasons]

            # final_positions = [int(data['finalStandings'][season]['position']) for season in seasons]
            points_per_season = [float(data['finalStandings'][season].get('points', '0')) for season in seasons]

            mean_wins, std_dev_wins, cv_wins = calculate_consistency(wins_per_season)
            mean_podiums, std_dev_podiums, cv_podiums = calculate_consistency(podiums_per_season)
            mean_poles, std_dev_poles, cv_poles = calculate_consistency(poles_per_season)
            mean_points, std_dev_points, cv_points = calculate_consistency(points_per_season)

            peak_season_wins, peak_wins = find_peak_season(wins_per_season, seasons)
            peak_season_podiums, peak_podiums = find_peak_season(podiums_per_season, seasons)
            peak_season_poles, peak_poles = find_peak_season(poles_per_season, seasons)

            race_positions_per_season = {season: [int(data['racePosition'][season]['positions'][race]) for race in data['racePosition'][season]['positions'] if data['racePosition'][season]['positions'][race] is not None] for season in seasons}
            quali_positions_per_season = {season: [int(data['qualiPosition'][season]['positions'][race]) for race in data['qualiPosition'][season]['positions'] if data['qualiPosition'][season]['positions'][race] is not None] for season in seasons}
            avg_race_positions = [np.mean(race_positions_per_season[season]) if len(race_positions_per_season[season]) > 0 else 0.0 for season in seasons]
            avg_quali_positions = [np.mean(quali_positions_per_season[season]) if len(quali_positions_per_season[season]) > 0 else 0.0 for season in seasons]

            total_races_per_season = {season: len(data['racePosition'][season]['positions']) for season in seasons}
            total_races = 0
            pole_conversion_rate = {}
            for season in seasons:
                total_races += total_races_per_season[season]
                pole_races = data["poles"][season]
                if len(pole_races):
                    tempwins = 0
                    for racex in pole_races:
                        if data["racePosition"][season]["positions"].get(racex) == "1":
                            tempwins += 1
                    pole_conversion_rate[season] = tempwins/len(pole_races)
                else:
                    pole_conversion_rate[season] = -1
            win_rate_per_season = [wins_per_season[seasons.index(season)] / total_races_per_season[season] if total_races_per_season[season] > 0 else 0.0 for season in seasons]
            podium_rate_per_season = [podiums_per_season[seasons.index(season)] / total_races_per_season[season] if total_races_per_season[season] > 0 else 0.0 for season in seasons]
            pole_rate_per_season = [poles_per_season[seasons.index(season)] / total_races_per_season[season] if total_races_per_season[season] > 0 else 0.0 for season in seasons]
            dnf_rate_per_season = [dnfs_per_season[seasons.index(season)] / total_races_per_season[season] if total_races_per_season[season] > 0 else 0.0 for season in seasons]
            win_rate = data['totalWins']/total_races if total_races > 0 else 0.0
            podium_rate = data['totalPodiums']/total_races if total_races > 0 else 0.0
            pole_rate = data['totalPoles']/total_races if total_races > 0 else 0.0
            dnf_rate = data['totalDNFs']/total_races if total_races > 0 else 0.0


            # pole_conversion_rate = data['totalWins'] / data['totalPoles'] if data['totalPoles'] > 0 else 0
            positions_gained_lost = calculate_positions_gained_lost(seasons, data['racePosition'], data['qualiPosition'])

            avg_positions_gained_lost_per_season = average_positions_gained_lost(seasons, positions_gained_lost)

            data['consistency'] = {
                'mean' : {
                    'wins' : mean_wins,
                    'podiums' : mean_podiums,
                    'poles' : mean_poles,
                    'points' : mean_points
                },
                'std' : {
                    'wins' : std_dev_wins,
                    'podiums' : std_dev_podiums,
                    'poles' : std_dev_poles,
                    'points': std_dev_points
                },
                'cv' : {
                    'wins' : cv_wins,
                    'podiums' : cv_podiums,
                    'poles' : cv_poles,
                    'points' : cv_points
                }
            }
            data['peakSeason'] = {
                'wins' : {
                    'season' : peak_season_wins,
                    'wins' : peak_wins
                },
                'podiums' : {
                    'season': peak_season_podiums,
                    'podiums': peak_podiums
                },
                'poles' : {
                    'season' : peak_season_poles,
                    'poles' : peak_poles
                }
            }
            data['avgRacePositions'] = {
                season : avg_race_positions[seasons.index(season)]
                for season in seasons
            }
            data['avgQualiPositions'] = {
                season : avg_quali_positions[seasons.index(season)]
                for season in seasons
            }
            data['rates'] = {
                'wins' : {
                    season : win_rate_per_season[seasons.index(season)] for season in seasons
                },
                'podiums' : {
                    season : podium_rate_per_season[seasons.index(season)] for season in seasons
                },
                'poles' : {
                    season : pole_rate_per_season[seasons.index(season)] for season in seasons
                },
                'DNFs': {
                    season : dnf_rate_per_season[seasons.index(season)] for season in seasons
                }
            }
            data['winRate'] = win_rate
            data['podiumRate'] = podium_rate
            data['poleRate'] = pole_rate
            data['dnfRate'] = dnf_rate
            data['ptwConRate'] = pole_conversion_rate
            data['positionsGainLost'] = positions_gained_lost
            convert_np_int_to_int(data)
            # replace_nan_with_minus_one(data)
        return data


    files_done = 0
    for filename in json_files:
        input_file = os.path.join(input_directory, filename)
        output_file = os.path.join(output_directory, filename)
        files_done += 1
        print("Current file: ", input_file)

        try:
            processed_data = process(input_file)
        except json.JSONDecodeError as e:
            print(f"Skipping invalid JSON in {input_file}: {e}")
            continue
        if processed_data is None:
            print(f"Skipping empty file {input_file}")
            continue

        serialized = json.dumps(processed_data, indent=4, ensure_ascii=False, cls=NpEncoder)
        with open(output_file, "w", encoding='utf-8') as f:
            f.write(serialized)
        print(files_done, input_file, output_file)
        print("---------------------------------------------")

    print("Driver Data analysis complete!")

def replace_NaN():
    input_directory = 'drivers2/'
    output_directory = 'drivers/'

    if not os.path.exists(output_directory):
        os.makedirs(output_directory)

    json_files = [f for f in os.listdir(input_directory) if f.endswith('.json')]

    def replace_nan_with_minus_one(d):
        def replace_nan(x):
            if isinstance(x, dict):
                return {k: replace_nan(v) for k, v in x.items()}
            elif isinstance(x, list):
                return [replace_nan(i) for i in x]
            elif isinstance(x, float) and math.isnan(x):
                return -1
            else:
                return x

        new_d = replace_nan(d)
        
        new_d = {(k if not (isinstance(k, float) and math.isnan(k)) else -1): v for k, v in new_d.items()}
        
        return new_d

    files_done = 0
    for filename in json_files:
        input_file = os.path.join(input_directory, filename)
        output_file = os.path.join(output_directory, filename)
        files_done += 1
        print("Current file: ", input_file)

        try:
            with open(input_file, 'r', encoding='utf-8-sig') as file:
                raw = file.read().strip()
            if not raw:
                print(f"Skipping empty file {input_file}")
                continue
            data = json.loads(raw)
        except json.JSONDecodeError as e:
            print(f"Skipping invalid JSON in {input_file}: {e}")
            continue

        if not data:
            continue
        updated_data = replace_nan_with_minus_one(data)
        serialized = json.dumps(updated_data, indent=4, ensure_ascii=False, cls=NpEncoder)
        with open(output_file, "w", encoding='utf-8') as f:
            f.write(serialized)
        print(files_done, input_file, output_file)
        print("-----------------------------------")
        
    shutil.rmtree('drivers2')
    print("Replaced NaNs in Driver Data!")

class NpEncoder(json.JSONEncoder):
    def default(self, obj):
        import numpy as np
        if isinstance(obj, np.integer):
            return int(obj)
        if isinstance(obj, np.floating):
            return float(obj)
        if isinstance(obj, np.ndarray):
            return obj.tolist()
        return super(NpEncoder, self).default(obj)

def ensure_directory_exists(directory_path):
    """Create directory if it doesn't exist"""
    if directory_path and not os.path.exists(directory_path):
        os.makedirs(directory_path)
        print(f"Created directory: {directory_path}")

def ensure_file_exists(file_path, default_content):
    """Create file with default content if it doesn't exist"""
    directory = os.path.dirname(file_path)
    ensure_directory_exists(directory)
    
    if not os.path.exists(file_path):
        with open(file_path, 'w', encoding='utf-8') as file:
            json.dump(default_content, file, indent=4, ensure_ascii=False)
        print(f"Created file: {file_path}")

def update_races():
    season = current_year
    
    # Ensure races directory exists
    ensure_directory_exists('races')
    
    # Ensure races.json exists with default structure
    races_file = 'races/races.json'
    default_races = {str(season): {}}
    ensure_file_exists(races_file, default_races)
    
    # Ensure racesbyMK.json exists with default structure
    races_by_mk_file = 'races/racesbyMK.json'
    ensure_file_exists(races_by_mk_file, {})
    
    # The official calendar (raceDetails.json, from Jolpica) is the source of truth for
    # WHICH races exist, their ORDER and their canonical NAMES. OpenF1 is only used to
    # look up the meeting_key. Previously every OpenF1 meeting whose raw name
    # (e.g. "São Paulo Grand Prix", "Spanish Grand Prix") didn't match an existing
    # canonical key was appended to the end of the season - including cancelled
    # rounds (Bahrain, Saudi Arabia) - which polluted the Race Viewer track list.
    race_details_file = f'races/{season}/raceDetails.json'
    if not os.path.exists(race_details_file):
        print("Warning: raceDetails.json missing, cannot rebuild races.json")
        return
    with open(race_details_file, 'r', encoding='utf-8-sig') as f:
        calendar = json.load(f)
    if not calendar:
        print("Warning: raceDetails.json empty, cannot rebuild races.json")
        return

    meetings = []
    response = safe_get(f'https://api.openf1.org/v1/meetings?year={season}')
    if response.status_code == 200:
        meetings = [m for m in (response.json() or [])
                    if "testing" not in m.get("meeting_name", "").lower()]
    else:
        print(f"Failed to get race meetings from OpenF1 API (Status: {response.status_code})")

    with open(races_file, 'r', encoding='utf-8-sig') as file:
        data = json.load(file)
    with open(races_by_mk_file, 'r', encoding='utf-8-sig') as g:
        races_by_mk = json.load(g)
    old_season = data.get(str(season), {})

    def find_meeting(race):
        """Match an OpenF1 meeting to a calendar round by date (meeting starts 0-4 days before race day)."""
        try:
            race_day = dt.strptime(race['date'], '%Y-%m-%d')
        except (KeyError, ValueError):
            return None
        for m in meetings:
            start = (m.get('date_start') or '')[:10]
            try:
                diff = (race_day - dt.strptime(start, '%Y-%m-%d')).days
            except ValueError:
                continue
            if 0 <= diff <= 4:
                return m
        return None

    new_season = {}
    for race in calendar:
        circuit = race.get('Circuit', {})
        locality = circuit.get('Location', {}).get('locality', '')
        name = canonical_race_name(race.get('raceName', ''), season, circuit.get('circuitId', ''), locality)

        meeting = find_meeting(race)
        if meeting:
            entry = {"meeting_key": meeting["meeting_key"], "location": meeting.get("location", locality)}
        elif name in old_season:
            entry = old_season[name]  # keep previously known key if OpenF1 is unavailable
        else:
            print(f"Warning: no OpenF1 meeting found for {name}, skipping")
            continue

        new_season[name] = entry
        races_by_mk[str(entry["meeting_key"])] = {
            "raceName": name,
            "location": entry["location"],
            "year": str(season),
        }

    if new_season != old_season or list(new_season) != list(old_season):
        data[str(season)] = new_season
        with open(races_file, 'w', encoding='utf-8') as f:
            json.dump(data, f, indent=4, ensure_ascii=False, cls=NpEncoder)
        print(f"Rebuilt races.json for {season} with {len(new_season)} races (calendar order)")
    else:
        print("races.json already up to date")

    with open(races_by_mk_file, 'w', encoding='utf-8') as g:
        json.dump(races_by_mk, g, indent=4, ensure_ascii=False, cls=NpEncoder)

    print("Race Details updated successfully!")

def format_race_entry(api_race):
    """Format a race entry from API data into the compact results.json format"""
    entry = {
        "season": api_race.get("season", str(current_year)),
        "round": api_race.get("round", ""),
        "url": api_race.get("url", ""),
        "raceName": api_race.get("raceName", ""),
        "Circuit": {
            "circuitId": api_race.get("Circuit", {}).get("circuitId", ""),
            "circuitName": api_race.get("Circuit", {}).get("circuitName", ""),
            "Location": {
                "locality": api_race.get("Circuit", {}).get("Location", {}).get("locality", ""),
                "country": api_race.get("Circuit", {}).get("Location", {}).get("country", "")
            }
        },
        "date": api_race.get("date", ""),
        "time": api_race.get("time", ""),
        "Results": []
    }
    for r in api_race.get("Results", []):
        drv = enrich_driver(dict(r.get("Driver", {})), r.get("number", ""))
        result_entry = {
            "number": r.get("number", ""),
            "position": r.get("position", ""),
            "points": r.get("points", "0"),
            "grid": r.get("grid", ""),
            "Driver": {
                "code": drv.get("code", ""),
                "givenName": drv.get("givenName", ""),
                "familyName": drv.get("familyName", "")
            },
            "Constructor": {
                "constructorId": r.get("Constructor", {}).get("constructorId", ""),
                "name": r.get("Constructor", {}).get("name", "")
            },
            "Time": { "time": r.get("Time", {}).get("time", "") if "Time" in r else r.get("status", "DNF") }
        }
        # Add FastestLap if present
        if "FastestLap" in r:
            fl = r["FastestLap"]
            fl_entry = {
                "rank": fl.get("rank", ""),
                "lap": fl.get("lap", ""),
                "Time": { "time": fl.get("Time", {}).get("time", "") }
            }
            if "AverageSpeed" in fl:
                fl_entry["AverageSpeed"] = {
                    "units": fl["AverageSpeed"].get("units", "kph"),
                    "speed": fl["AverageSpeed"].get("speed", "")
                }
            result_entry["FastestLap"] = fl_entry
        entry["Results"].append(result_entry)
    return entry

def format_qualifying_entry(api_race):
    """Format a qualifying entry from API data into the compact qualifying.json format"""
    entry = {
        "season": api_race.get("season", str(current_year)),
        "round": api_race.get("round", ""),
        "url": api_race.get("url", ""),
        "raceName": api_race.get("raceName", ""),
        "Circuit": {
            "circuitId": api_race.get("Circuit", {}).get("circuitId", ""),
            "circuitName": api_race.get("Circuit", {}).get("circuitName", ""),
            "Location": {
                "locality": api_race.get("Circuit", {}).get("Location", {}).get("locality", ""),
                "country": api_race.get("Circuit", {}).get("Location", {}).get("country", "")
            }
        },
        "date": api_race.get("date", ""),
        "time": api_race.get("time", ""),
        "QualifyingResults": []
    }
    for qr in api_race.get("QualifyingResults", []):
        drv = enrich_driver(dict(qr.get("Driver", {})), qr.get("number", ""))
        qr_entry = {
            "number": qr.get("number", ""),
            "position": qr.get("position", ""),
            "Driver": {
                "code": drv.get("code", ""),
                "givenName": drv.get("givenName", ""),
                "familyName": drv.get("familyName", "")
            },
            "Constructor": {
                "constructorId": qr.get("Constructor", {}).get("constructorId", ""),
                "name": qr.get("Constructor", {}).get("name", "")
            }
        }
        # Add Q1, Q2, Q3 only if present
        if "Q1" in qr:
            qr_entry["Q1"] = qr["Q1"]
        if "Q2" in qr:
            qr_entry["Q2"] = qr["Q2"]
        if "Q3" in qr:
            qr_entry["Q3"] = qr["Q3"]
        entry["QualifyingResults"].append(qr_entry)
    return entry

def format_sprint_entry(api_race):
    """Format a sprint entry from API data into the compact sprint.json format"""
    entry = {
        "season": api_race.get("season", str(current_year)),
        "round": api_race.get("round", ""),
        "url": api_race.get("url", ""),
        "raceName": api_race.get("raceName", ""),
        "Circuit": {
            "circuitId": api_race.get("Circuit", {}).get("circuitId", ""),
            "circuitName": api_race.get("Circuit", {}).get("circuitName", ""),
            "Location": {
                "locality": api_race.get("Circuit", {}).get("Location", {}).get("locality", ""),
                "country": api_race.get("Circuit", {}).get("Location", {}).get("country", "")
            }
        },
        "date": api_race.get("date", ""),
        "time": api_race.get("time", ""),
        "Results": []
    }
    for r in api_race.get("SprintResults", api_race.get("Results", [])):
        drv = enrich_driver(dict(r.get("Driver", {})), r.get("number", ""))
        result_entry = {
            "number": r.get("number", ""),
            "position": r.get("position", ""),
            "points": r.get("points", "0"),
            "grid": r.get("grid", ""),
            "Driver": {
                "code": drv.get("code", ""),
                "givenName": drv.get("givenName", ""),
                "familyName": drv.get("familyName", "")
            },
            "Constructor": {
                "constructorId": r.get("Constructor", {}).get("constructorId", ""),
                "name": r.get("Constructor", {}).get("name", "")
            },
            "Time": { "time": r.get("Time", {}).get("time", "") if "Time" in r else r.get("status", "DNF") }
        }
        entry["Results"].append(result_entry)
    return entry

def write_compact_race_json(data, filepath, results_key="Results"):
    """Write race data in compact readable format: one line per driver result"""
    lines = ["["]
    for i, race in enumerate(data):
        lines.append("    {")
        header = ", ".join(f'"{k}": {json.dumps(race[k], ensure_ascii=False)}' for k in ["season", "round", "url", "raceName"] if k in race)
        lines.append(f"        {header},")
        lines.append(f'        "Circuit": {json.dumps(race.get("Circuit", {}), ensure_ascii=False)},')
        dt_parts = ", ".join(f'"{k}": {json.dumps(race[k], ensure_ascii=False)}' for k in ["date", "time"] if k in race)
        lines.append(f"        {dt_parts},")
        results = race.get(results_key, [])
        lines.append(f'        "{results_key}": [')
        for j, result in enumerate(results):
            comma = "," if j < len(results) - 1 else ""
            lines.append(f"            {json.dumps(result, ensure_ascii=False, cls=NpEncoder)}{comma}")
        lines.append("        ]")
        comma = "," if i < len(data) - 1 else ""
        lines.append(f"    }}{comma}")
    lines.append("]")
    with open(filepath, 'w', encoding='utf-8') as f:
        f.write("\n".join(lines) + "\n")

def update_raceResults():
    """Fetch race results and write to results.json in compact format"""
    season = current_year
    race_details_file = 'raceDetails.json'
    if not os.path.exists(race_details_file):
        race_details_file = f'races/{season}/raceDetails.json'
    ensure_file_exists(race_details_file, [])

    with open(race_details_file, 'r', encoding='utf-8-sig') as file:
        races = json.load(file)

    result = []
    for race in races:
        if dt.strptime(race['date'], '%Y-%m-%d') < dt.now():
            print(race['raceName'], season)
            url = f'{api_url}/{season}/{race["round"]}/results.json'

            max_retries = 5
            wait_time = 10
            for attempt in range(1, max_retries + 1):
                response = safe_get(url)
                if response.status_code == 200:
                    responsedata = response.json()
                    api_races = responsedata.get('MRData', {}).get('RaceTable', {}).get('Races', [])
                    if api_races:
                        result.append(format_race_entry(api_races[0]))
                    break
                elif response.status_code == 429:
                    retry_after = response.headers.get('Retry-After')
                    sleep_for = int(retry_after) if retry_after else wait_time
                    wait_time = min(wait_time * 2, 60)
                    print(f"Rate limited (429). Waiting {sleep_for}s before retry {attempt}/{max_retries}...")
                    time.sleep(sleep_for)
                else:
                    print(f"Failed to get race results for {race['raceName']} (Status: {response.status_code})")
                    break
            else:
                print(f"Exceeded max retries for {race['raceName']}, skipping.")
        else:
            break

    # Patch missing grid positions from qualifying.json
    try:
        with open(f'{current_year}/qualifying.json', 'r', encoding='utf-8-sig') as qf:
            quali_races = json.load(qf)
            for race in result:
                qrace = next((qr for qr in quali_races if qr.get("round") == race.get("round")), None)
                if qrace:
                    for res in race.get("Results", []):
                        if res.get("grid") is None or res.get("grid") == "" or str(res.get("grid")).lower() == "null":
                            code = res.get("Driver", {}).get("code")
                            if code:
                                q_driver = next((q for q in qrace.get("QualifyingResults", []) if q.get("Driver", {}).get("code") == code), None)
                                if q_driver and q_driver.get("position"):
                                    res["grid"] = str(q_driver.get("position"))
    except Exception as e:
        print("Could not patch grid from qualifying:", e)

    write_compact_race_json(result, f'{current_year}/results.json', 'Results')

    print("Race Results updated successfully!")

def update_qualifying():
    """Fetch qualifying results and write to qualifying.json in compact format"""
    season = current_year
    race_details_file = 'raceDetails.json'
    if not os.path.exists(race_details_file):
        race_details_file = f'races/{season}/raceDetails.json'
    ensure_file_exists(race_details_file, [])

    with open(race_details_file, 'r', encoding='utf-8-sig') as file:
        races = json.load(file)

    result = []
    for race in races:
        if dt.strptime(race['date'], '%Y-%m-%d') < dt.now():
            print(race['raceName'], season)
            url = f'{api_url}/{season}/{race["round"]}/qualifying.json'

            max_retries = 5
            wait_time = 10
            for attempt in range(1, max_retries + 1):
                response = safe_get(url)
                if response.status_code == 200:
                    responsedata = response.json()
                    api_races = responsedata.get('MRData', {}).get('RaceTable', {}).get('Races', [])
                    if api_races:
                        result.append(format_qualifying_entry(api_races[0]))
                    break
                elif response.status_code == 429:
                    retry_after = response.headers.get('Retry-After')
                    sleep_for = int(retry_after) if retry_after else wait_time
                    wait_time = min(wait_time * 2, 60)
                    print(f"Rate limited (429). Waiting {sleep_for}s before retry {attempt}/{max_retries}...")
                    time.sleep(sleep_for)
                else:
                    print(f"Failed to get qualifying results for {race['raceName']} (Status: {response.status_code})")
                    break
            else:
                print(f"Exceeded max retries for {race['raceName']}, skipping.")
        else:
            break

    write_compact_race_json(result, f'{current_year}/qualifying.json', 'QualifyingResults')

    print("Qualifying results updated successfully!")

def update_sprintResults():
    """Fetch sprint results and write to sprint.json in compact format"""
    season = current_year
    race_details_file = 'raceDetails.json'
    if not os.path.exists(race_details_file):
        race_details_file = f'races/{season}/raceDetails.json'
    ensure_file_exists(race_details_file, [])

    with open(race_details_file, 'r', encoding='utf-8-sig') as file:
        races = json.load(file)

    result = []
    for race in races:
        # Only fetch sprints for sprint weekends (have "Sprint" in raceDetails)
        if 'Sprint' not in race:
            continue
        sprint_date = race['Sprint']['date']
        if dt.strptime(sprint_date, '%Y-%m-%d') < dt.now():
            print(f"Sprint: {race['raceName']}", season)
            url = f'{api_url}/{season}/{race["round"]}/sprint.json'

            max_retries = 5
            wait_time = 10
            for attempt in range(1, max_retries + 1):
                response = safe_get(url)
                if response.status_code == 200:
                    responsedata = response.json()
                    api_races = responsedata.get('MRData', {}).get('RaceTable', {}).get('Races', [])
                    if api_races:
                        result.append(format_sprint_entry(api_races[0]))
                    break
                elif response.status_code == 429:
                    retry_after = response.headers.get('Retry-After')
                    sleep_for = int(retry_after) if retry_after else wait_time
                    wait_time = min(wait_time * 2, 60)
                    print(f"Rate limited (429). Waiting {sleep_for}s before retry {attempt}/{max_retries}...")
                    time.sleep(sleep_for)
                else:
                    print(f"Failed to get sprint results for {race['raceName']} (Status: {response.status_code})")
                    break
            else:
                print(f"Exceeded max retries for {race['raceName']}, skipping.")
        else:
            # Don't break - future sprint weekends may exist after non-sprint ones
            continue

    write_compact_race_json(result, f'{current_year}/sprint.json', 'Results')

    print("Sprint Results updated successfully!")

def update_driverStandings():
    for season in [current_year]:
        # Ensure season directory exists
        season_dir = f'races/{season}'
        ensure_directory_exists(season_dir)
        
        # Ensure raceDetails.json exists with default content
        race_details_file = f'{season_dir}/raceDetails.json'
        ensure_file_exists(race_details_file, [])
        
        with open(race_details_file, 'r', encoding='utf-8-sig') as file:
            races = json.load(file)
        
        result = {}
        prev = []  # Initialize prev with an empty list
        
        for race in races:
            race_date = dt.strptime(race['date'], '%Y-%m-%d')
            if race_date < dt.now():
                print(race['raceName'], season)
                url = f'{api_url}/{season}/{race["round"]}/driverStandings.json'
                
                # retry logic parameters
                max_retries = 5
                wait_time = 10  # start with 10 second
                for attempt in range(1, max_retries + 1):
                    response = safe_get(url)
                    if response.status_code == 200:
                        data = response.json()
                        mt = data.get('MRData', {}).get('StandingsTable', {}) \
                                 .get('StandingsLists', [])
                        if mt and 'DriverStandings' in mt[0]:
                            for st in mt[0]['DriverStandings']:
                                if 'Driver' in st:
                                    enrich_driver(st['Driver'])
                            result[race['round']] = mt[0]['DriverStandings']
                            prev = result[race['round']]
                        break
                    elif response.status_code == 429:
                        # Too many requests: back off
                        retry_after = response.headers.get('Retry-After')
                        if retry_after is not None:
                            sleep_for = int(retry_after)
                        else:
                            sleep_for = wait_time
                            wait_time = min(wait_time * 2, 60)  # cap at 60s
                        print(f"Rate limited (429). Waiting {sleep_for}s before retry {attempt}/{max_retries}...")
                        time.sleep(sleep_for)
                    else:
                        print(f"Failed to get driver standings for {race['raceName']} (Status: {response.status_code})")
                        break
                else:
                    print(f"Exceeded max retries for {race['raceName']}, skipping.")
            else:
                if prev:  # Only add 'latest' if prev has been set
                    result['latest'] = prev
                break
        
        # Patch driverStandings with correct points from results.json and sprint.json
        try:
            with open(f'{current_year}/results.json', 'r', encoding='utf-8-sig') as rf:
                race_results = json.load(rf)
            
            sprint_results = []
            try:
                with open(f'{current_year}/sprint.json', 'r', encoding='utf-8-sig') as sf:
                    sprint_results = json.load(sf)
            except Exception:
                pass
            
            driver_points_by_round = {}
            current_points = {}
            
            for race in race_results:
                rnd = race.get("round")
                for res in race.get("Results", []):
                    code = res.get("Driver", {}).get("code")
                    if code:
                        pts = float(res.get("points", 0))
                        current_points[code] = current_points.get(code, 0) + pts
                
                # Add sprint points for this round if any
                for spr_race in sprint_results:
                    if spr_race.get("round") == rnd:
                        # Sometimes Jolpica returns Sprint data under "Results" instead of "SprintResults"
                        spr_list = spr_race.get("SprintResults") or spr_race.get("Results", [])
                        for res in spr_list:
                            code = res.get("Driver", {}).get("code")
                            if code:
                                current_points[code] = current_points.get(code, 0) + float(res.get("points", 0))
                
                driver_points_by_round[rnd] = current_points.copy()
            
            # Now update the standings in result
            for round_num, standings in result.items():
                if round_num == 'latest':
                    valid_rounds = [int(k) for k in result.keys() if k.isdigit()]
                    round_key = str(max(valid_rounds)) if valid_rounds else None
                else:
                    round_key = str(round_num)
                
                points_for_round = driver_points_by_round.get(round_key, {})
                for standing in standings:
                    code = standing.get("Driver", {}).get("code")
                    if code in points_for_round:
                        pts = points_for_round[code]
                        standing["points"] = str(int(pts)) if pts.is_integer() else str(pts)
                
                # Re-sort standings by points (descending) and update position field
                standings.sort(key=lambda x: float(x.get("points", 0)), reverse=True)
                for i, standing in enumerate(standings):
                    standing["position"] = str(i + 1)
                    standing["positionText"] = str(i + 1)
        except Exception as e:
            print("Could not patch driverStandings points:", e)

        driver_standings_file = f'{season_dir}/driverStandings.json'
        with open(driver_standings_file, 'w', encoding='utf-8') as file:
            json.dump(result, file, indent=4, ensure_ascii=False, cls=NpEncoder)

    print('Driver Standings updated successfully!')

def update_constructorStandings():
    for season in [current_year]:
        # Ensure season directory exists
        season_dir = f'races/{season}'
        ensure_directory_exists(season_dir)
        
        # Ensure raceDetails.json exists with default content
        race_details_file = f'{season_dir}/raceDetails.json'
        ensure_file_exists(race_details_file, [])
        
        with open(race_details_file, 'r', encoding='utf-8-sig') as file:
            races = json.load(file)
        
        result = {}
        prev = []  # Initialize prev with an empty list
        
        for race in races:
            race_date = dt.strptime(race['date'], '%Y-%m-%d')
            if race_date < dt.now():
                print(race['raceName'], season)
                url = f'{api_url}/{season}/{race["round"]}/constructorStandings.json'
                
                # retry logic parameters
                max_retries = 5
                wait_time = 10  # start with 10 second
                for attempt in range(1, max_retries + 1):
                    response = safe_get(url)
                    if response.status_code == 200:
                        data = response.json()
                        standings_lists = (
                            data.get('MRData', {})
                                .get('StandingsTable', {})
                                .get('StandingsLists', [])
                        )
                        if standings_lists and 'ConstructorStandings' in standings_lists[0]:
                            result[race['round']] = standings_lists[0]['ConstructorStandings']
                            prev = result[race['round']]
                        break
                    elif response.status_code == 429:
                        # Too many requests: back off
                        retry_after = response.headers.get('Retry-After')
                        if retry_after is not None:
                            sleep_for = int(retry_after)
                        else:
                            sleep_for = wait_time
                            wait_time = min(wait_time * 2, 60)  # cap at 60s
                        print(f"Rate limited (429). Waiting {sleep_for}s before retry {attempt}/{max_retries}...")
                        time.sleep(sleep_for)
                    else:
                        print(f"Failed to get constructor standings for {race['raceName']} (Status: {response.status_code})")
                        break
                else:
                    print(f"Exceeded max retries for {race['raceName']}, skipping.")
            else:
                if prev:  # Only add 'latest' if prev has been set
                    result['latest'] = prev
                break
        
        # Patch constructorStandings with correct points from results.json and sprint.json
        try:
            with open(f'{current_year}/results.json', 'r', encoding='utf-8-sig') as rf:
                race_results = json.load(rf)
            
            sprint_results = []
            try:
                with open(f'{current_year}/sprint.json', 'r', encoding='utf-8-sig') as sf:
                    sprint_results = json.load(sf)
            except Exception:
                pass
            
            constructor_points_by_round = {}
            current_points = {}
            
            for race in race_results:
                rnd = race.get("round")
                for res in race.get("Results", []):
                    code = res.get("Constructor", {}).get("constructorId")
                    if code:
                        pts = float(res.get("points", 0))
                        current_points[code] = current_points.get(code, 0) + pts
                
                # Add sprint points for this round if any
                for spr_race in sprint_results:
                    if spr_race.get("round") == rnd:
                        spr_list = spr_race.get("SprintResults") or spr_race.get("Results", [])
                        for res in spr_list:
                            code = res.get("Constructor", {}).get("constructorId")
                            if code:
                                current_points[code] = current_points.get(code, 0) + float(res.get("points", 0))
                
                constructor_points_by_round[rnd] = current_points.copy()
            
            # Now update the latest round in result
            for round_num, standings in result.items():
                if round_num == 'latest':
                    valid_rounds = [int(k) for k in result.keys() if k.isdigit()]
                    round_key = str(max(valid_rounds)) if valid_rounds else None
                else:
                    round_key = str(round_num)
                
                points_for_round = constructor_points_by_round.get(round_key, {})
                for standing in standings:
                    code = standing.get("Constructor", {}).get("constructorId")
                    if code in points_for_round:
                        pts = points_for_round[code]
                        standing["points"] = str(int(pts)) if pts.is_integer() else str(pts)
                
                # Re-sort standings by points (descending) and update position field
                standings.sort(key=lambda x: float(x.get("points", 0)), reverse=True)
                for i, standing in enumerate(standings):
                    standing["position"] = str(i + 1)
                    standing["positionText"] = str(i + 1)
        except Exception as e:
            print("Could not patch constructorStandings points:", e)

        constructor_standings_file = f'{season_dir}/constructorStandings.json'
        with open(constructor_standings_file, 'w', encoding='utf-8') as file:
            json.dump(result, file, indent=4, ensure_ascii=False, cls=NpEncoder)

    print('Constructor Standings updated successfully!')
# This function is no longer needed as its functionality is included in update_all()
def initialize_race_details():
    """Initialize race details file for current season if it doesn't exist"""
    season = current_year
    season_dir = f'races/{season}'
    ensure_directory_exists(season_dir)
    
    race_details_file = f'{season_dir}/raceDetails.json'
    
    # If file doesn't exist or is empty, fetch race calendar from API
    if not os.path.exists(race_details_file) or os.path.getsize(race_details_file) == 0:
        races = fetch_race_calendar(season)
        if races and len(races) > 0:
            with open(race_details_file, 'w', encoding='utf-8') as file:
                json.dump(races, file, indent=4, ensure_ascii=False, cls=NpEncoder)
            print(f"Initialized race details for {season} with {len(races)} races")
        else:
            # Create empty array if API doesn't return expected data
            ensure_file_exists(race_details_file, [])
            print("Warning: Could not initialize race details from API")

def fetch_race_calendar(season):
    """Fetch race calendar from API for given season, excluding Pre-Season Testing"""
    url = f'{api_url}/{season}.json'
    response = safe_get(url)
    
    if response.status_code == 200:
        responsedata = response.json()
        if 'MRData' in responsedata and 'RaceTable' in responsedata['MRData'] and 'Races' in responsedata['MRData']['RaceTable']:
            races = responsedata['MRData']['RaceTable']['Races']
            # Filter out any "Pre-Season Testing" events
            filtered_races = [race for race in races if "Pre-Season Testing" not in race.get('raceName', '')]
            return filtered_races
    
    print(f"Warning: Couldn't fetch race calendar for {season} from API")
    return []

def pre_checks():
    """Perform pre-update checks and initialize necessary files"""
    season = current_year
    
    # Ensure base directory structure exists
    ensure_directory_exists('races')
    ensure_directory_exists(f'races/{season}')
    
    # Initialize races.json with proper structure if empty
    races_file = 'races/races.json'
    if not os.path.exists(races_file) or os.path.getsize(races_file) == 0:
        with open(races_file, 'w', encoding='utf-8') as f:
            json.dump({str(season): {}}, f, indent=4, ensure_ascii=False, cls=NpEncoder)
        print(f"Initialized races.json with structure for {season}")
    
    # Initialize racesbyMK.json if empty
    races_by_mk_file = 'races/racesbyMK.json'
    if not os.path.exists(races_by_mk_file) or os.path.getsize(races_by_mk_file) == 0:
        with open(races_by_mk_file, 'w', encoding='utf-8') as f:
            json.dump({}, f, indent=4, ensure_ascii=False, cls=NpEncoder)
        print(f"Initialized racesbyMK.json with empty structure")
    
    # Initialize race details which other functions depend on
    race_details_file = f'races/{season}/raceDetails.json'
    if not os.path.exists(race_details_file) or os.path.getsize(race_details_file) == 0:
        races = fetch_race_calendar(season)
        with open(race_details_file, 'w', encoding='utf-8') as f:
            json.dump(races, f, indent=4, ensure_ascii=False, cls=NpEncoder)
        print(f"Initialized raceDetails.json with {len(races)} races for {season}")
    
    # Verify race details file has data before proceeding
    with open(race_details_file, 'r', encoding='utf-8-sig') as f:
        race_data = json.load(f)
    
    if not race_data or len(race_data) == 0:
        print("Warning: No race data found for the current season. Attempting to fetch from API...")
        race_data = fetch_race_calendar(season)
        if race_data and len(race_data) > 0:
            with open(race_details_file, 'w', encoding='utf-8') as f:
                json.dump(race_data, f, indent=4, ensure_ascii=False, cls=NpEncoder)
            print(f"Successfully fetched and saved {len(race_data)} races for {season}")
            return True
        else:
            print("Error: Could not fetch race data from API. Manual initialization required.")
            print("Skipping remaining updates as they depend on race data.")
            return False
    
    return True


def remove_jak_crawford():
    import json
    import os
    print("==========Removing Jak Crawford==========")
    path = os.path.join(os.path.dirname(__file__), 'constructors', '2027', 'aston_martin.json')
    try:
        if os.path.exists(path):
            with open(path, 'r', encoding='utf-8-sig') as file:
                data = json.load(file)
            
            if isinstance(data, list):
                data = [d for d in data if d.get('driverId') != 'jak_crawford']
            elif 'Drivers' in data:
                data['Drivers'] = [d for d in data['Drivers'] if d.get('driverId') != 'jak_crawford']
                
            with open(path, 'w', encoding='utf-8') as file:
                json.dump(data, file, indent=4)
    except Exception as e:
        pass

def fix_antonelli_name():
    import os
    for root, dirs, files in os.walk('.'):
        for f in files:
            if f.endswith('.json'):
                path = os.path.join(root, f)
                try:
                    with open(path, 'r', encoding='utf-8-sig') as file:
                        content = file.read()
                    if '"Andrea Kimi"' in content:
                        content = content.replace('"Andrea Kimi"', '"Kimi"')
                        with open(path, 'w', encoding='utf-8') as file:
                            file.write(content)
                except Exception as e:
                    pass

def update():
    print("==========Updating constructors==========")
    update_constructors()
    print("==========Updating Race Details==========")
    checks_ok = pre_checks()
    if checks_ok:
        update_races()
        print("==========Updating Race Results==========")
        update_raceResults()
        print("==========Updating Qualifying Sessions==========")
        update_qualifying()
        print("==========Updating Sprint Results==========")
        update_sprintResults()
        print("==========Updating Driver Standings==========")
        update_driverStandings()
        print("==========Updating Constructor Standings==========")
        update_constructorStandings()
    print("==========Updating constructor drivers==========")
    update_constructor_drivers()
    # Driver data is built AFTER results are fetched so the latest race is included
    print("==========Updating Driver Data==========")
    update_driverData()
    print("==========Analysing Driver Data==========")
    analyse_driverData()
    print("==========Replacing NaNs in Driver Data==========")
    replace_NaN()  
    print("==========Removing Jak Crawford==========")
    remove_jak_crawford()
    print("==========Fixing Antonelli Name==========")
    fix_antonelli_name()
if __name__ == "__main__":
    update()