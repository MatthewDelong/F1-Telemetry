import requests
from bs4 import BeautifulSoup
import json
import re
import os
import sys
import datetime

def parse_standings(url):
    html = requests.get(url).text
    soup = BeautifulSoup(html, 'html.parser')
    standings = []
    season = None
    
    # Check for NEXT_DATA
    m = re.search(r'<script id="__NEXT_DATA__" type="application/json">(.*?)</script>', html, re.S)
    if m:
        try:
            data = json.loads(m.group(1))
            page_data = data.get('props', {}).get('pageProps', {}).get('pageData', {})
            season_raw = str(page_data.get('SeasonName') or page_data.get('Season') or '')
            ym = re.search(r'\b(20\d{2})\b', season_raw)
            if ym:
                season = ym.group(1)
            st = page_data.get('Standings', [])
            for item in st:
                name = item.get('FullName') or item.get('DisplayName') or item.get('TeamName') or str(item.get('Position'))
                name = re.sub(r'^\d+', '', name).strip()
                pts = item.get('TotalPoints', 0)
                standings.append({"name": name, "points": pts})
            return standings, season
        except:
            pass

    for tr in soup.find_all('tr'):
        th = tr.find('th')
        if not th: continue
        name = th.text.strip()
        if not name or name == 'Driver' or name == 'Team' or '-' in name and 'Mar' in name or 'Feb' in name or 'Apr' in name or 'May' in name or 'Jun' in name or 'Jul' in name or 'Aug' in name or 'Sep' in name or 'Oct' in name or 'Nov' in name or 'Dec' in name: 
            continue
        
        tds = tr.find_all('td')
        if tds:
            total_th = tr.find_all('th', class_=re.compile('sticky_right'))
            if total_th:
                total_points = total_th[-1].text.strip()
            else:
                total_points = tds[-1].text.strip()
                
            try:
                name = re.sub(r'^\d+', '', name).strip()
                pts = float(total_points) if '.' in total_points else int(total_points)
                standings.append({
                    "name": name,
                    "points": pts
                })
            except:
                pass
                
    return standings, season

def main():
    driver_url = 'https://www.fiaformula2.com/Standings/Driver'
    team_url = 'https://www.fiaformula2.com/Standings/Team'
    
    drivers, d_season = parse_standings(driver_url)
    teams, t_season = parse_standings(team_url)
    
    season = sys.argv[1] if len(sys.argv) > 1 else (d_season or t_season or str(datetime.date.today().year))
    out_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), season)
    os.makedirs(out_dir, exist_ok=True)
    
    print(f"Scraped {len(drivers)} F2 drivers and {len(teams)} F2 teams for {season}.")
    
    with open(os.path.join(out_dir, 'official_driver_standings.json'), 'w', encoding='utf-8') as f:
        json.dump(drivers, f, indent=2, ensure_ascii=False)
        
    with open(os.path.join(out_dir, 'official_team_standings.json'), 'w', encoding='utf-8') as f:
        json.dump(teams, f, indent=2, ensure_ascii=False)

if __name__ == '__main__':
    main()
