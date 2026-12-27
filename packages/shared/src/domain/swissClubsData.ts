import type { SfvRegionalAssociation } from './types.js';

export interface SwissClub {
  name: string;
  sfvClubNumber: string;
  sourceRegionalAssociation: string;
  sourceAssociationCode: string;
  regionalAssociation: SfvRegionalAssociation;
  clubUrl: string;
}

const clubDataJson = String.raw`[{
    "name": "ADPG",
    "sfvClubNumber": "6139",
    "sourceRegionalAssociation": "Association cantonale genevoise de football",
    "sourceAssociationCode": "ACGF",
    "regionalAssociation": "ACGF",
    "clubUrl": "https://www.acgf.ch/desktopdefault.aspx/tabid-1241/v-863/"
  },
  {
    "name": "AS Charmilles",
    "sfvClubNumber": "6507",
    "sourceRegionalAssociation": "Association cantonale genevoise de football",
    "sourceAssociationCode": "ACGF",
    "regionalAssociation": "ACGF",
    "clubUrl": "https://www.acgf.ch/desktopdefault.aspx/tabid-1241/v-1495799/"
  },
  {
    "name": "Association cantonale genevoise de football",
    "sfvClubNumber": "6000",
    "sourceRegionalAssociation": "Association cantonale genevoise de football",
    "sourceAssociationCode": "ACGF",
    "regionalAssociation": "ACGF",
    "clubUrl": "https://www.acgf.ch/desktopdefault.aspx/tabid-1241/v-624315/"
  },
  {
    "name": "Association du Servette FC",
    "sfvClubNumber": "6126",
    "sourceRegionalAssociation": "Association cantonale genevoise de football",
    "sourceAssociationCode": "ACGF",
    "regionalAssociation": "ACGF",
    "clubUrl": "https://www.acgf.ch/desktopdefault.aspx/tabid-1241/v-850/"
  },
  {
    "name": "Association Pervenches",
    "sfvClubNumber": "6509",
    "sourceRegionalAssociation": "Association cantonale genevoise de football",
    "sourceAssociationCode": "ACGF",
    "regionalAssociation": "ACGF",
    "clubUrl": "https://www.acgf.ch/desktopdefault.aspx/tabid-1241/v-1761286/"
  },
  {
    "name": "Avanchet-Sport FC",
    "sfvClubNumber": "6149",
    "sourceRegionalAssociation": "Association cantonale genevoise de football",
    "sourceAssociationCode": "ACGF",
    "regionalAssociation": "ACGF",
    "clubUrl": "https://www.acgf.ch/desktopdefault.aspx/tabid-1241/v-512919/"
  },
  {
    "name": "CD Cerceda-Genève",
    "sfvClubNumber": "6110",
    "sourceRegionalAssociation": "Association cantonale genevoise de football",
    "sourceAssociationCode": "ACGF",
    "regionalAssociation": "ACGF",
    "clubUrl": "https://www.acgf.ch/desktopdefault.aspx/tabid-1241/v-834/"
  },
  {
    "name": "Club Atlético de Genève",
    "sfvClubNumber": "6151",
    "sourceRegionalAssociation": "Association cantonale genevoise de football",
    "sourceAssociationCode": "ACGF",
    "regionalAssociation": "ACGF",
    "clubUrl": "https://www.acgf.ch/desktopdefault.aspx/tabid-1241/v-964218/"
  },
  {
    "name": "Club Benfica Genève",
    "sfvClubNumber": "6142",
    "sourceRegionalAssociation": "Association cantonale genevoise de football",
    "sourceAssociationCode": "ACGF",
    "regionalAssociation": "ACGF",
    "clubUrl": "https://www.acgf.ch/desktopdefault.aspx/tabid-1241/v-866/"
  },
  {
    "name": "Compesières FC",
    "sfvClubNumber": "6108",
    "sourceRegionalAssociation": "Association cantonale genevoise de football",
    "sourceAssociationCode": "ACGF",
    "regionalAssociation": "ACGF",
    "clubUrl": "https://www.acgf.ch/desktopdefault.aspx/tabid-1241/v-832/"
  },
  {
    "name": "CS Chênois",
    "sfvClubNumber": "6105",
    "sourceRegionalAssociation": "Association cantonale genevoise de football",
    "sourceAssociationCode": "ACGF",
    "regionalAssociation": "ACGF",
    "clubUrl": "https://www.el-pl.ch/desktopdefault.aspx/tabid-1212/v-829/"
  },
  {
    "name": "CS Interstar",
    "sfvClubNumber": "6128",
    "sourceRegionalAssociation": "Association cantonale genevoise de football",
    "sourceAssociationCode": "ACGF",
    "regionalAssociation": "ACGF",
    "clubUrl": "https://www.acgf.ch/desktopdefault.aspx/tabid-1241/v-852/"
  },
  {
    "name": "CS Italien GE",
    "sfvClubNumber": "6115",
    "sourceRegionalAssociation": "Association cantonale genevoise de football",
    "sourceAssociationCode": "ACGF",
    "regionalAssociation": "ACGF",
    "clubUrl": "https://www.acgf.ch/desktopdefault.aspx/tabid-1241/v-839/"
  },
  {
    "name": "Etoile Carouge FC",
    "sfvClubNumber": "6510",
    "sourceRegionalAssociation": "Association cantonale genevoise de football",
    "sourceAssociationCode": "ACGF",
    "regionalAssociation": "ACGF",
    "clubUrl": "https://www.acgf.ch/desktopdefault.aspx/tabid-1241/v-873/"
  },
  {
    "name": "Etoile Carouge Football Club SA",
    "sfvClubNumber": "6701",
    "sourceRegionalAssociation": "Association cantonale genevoise de football",
    "sourceAssociationCode": "ACGF",
    "regionalAssociation": "ACGF",
    "clubUrl": "https://www.acgf.ch/desktopdefault.aspx/tabid-1241/v-1761136/"
  },
  {
    "name": "Etoile Espagnole FC",
    "sfvClubNumber": "6111",
    "sourceRegionalAssociation": "Association cantonale genevoise de football",
    "sourceAssociationCode": "ACGF",
    "regionalAssociation": "ACGF",
    "clubUrl": "https://www.acgf.ch/desktopdefault.aspx/tabid-1241/v-835/"
  },
  {
    "name": "FC Association des Portugais de Genève",
    "sfvClubNumber": "6100",
    "sourceRegionalAssociation": "Association cantonale genevoise de football",
    "sourceAssociationCode": "ACGF",
    "regionalAssociation": "ACGF",
    "clubUrl": "https://www.acgf.ch/desktopdefault.aspx/tabid-1241/v-824/"
  },
  {
    "name": "FC Aïre-le-Lignon",
    "sfvClubNumber": "6548",
    "sourceRegionalAssociation": "Association cantonale genevoise de football",
    "sourceAssociationCode": "ACGF",
    "regionalAssociation": "ACGF",
    "clubUrl": "https://www.acgf.ch/desktopdefault.aspx/tabid-1241/v-894/"
  },
  {
    "name": "FC Champel",
    "sfvClubNumber": "6103",
    "sourceRegionalAssociation": "Association cantonale genevoise de football",
    "sourceAssociationCode": "ACGF",
    "regionalAssociation": "ACGF",
    "clubUrl": "https://www.acgf.ch/desktopdefault.aspx/tabid-1241/v-827/"
  },
  {
    "name": "FC Choulex",
    "sfvClubNumber": "6502",
    "sourceRegionalAssociation": "Association cantonale genevoise de football",
    "sourceAssociationCode": "ACGF",
    "regionalAssociation": "ACGF",
    "clubUrl": "https://www.acgf.ch/desktopdefault.aspx/tabid-1241/v-872/"
  },
  {
    "name": "FC City",
    "sfvClubNumber": "6106",
    "sourceRegionalAssociation": "Association cantonale genevoise de football",
    "sourceAssociationCode": "ACGF",
    "regionalAssociation": "ACGF",
    "clubUrl": "https://www.acgf.ch/desktopdefault.aspx/tabid-1241/v-830/"
  },
  {
    "name": "FC Coheran",
    "sfvClubNumber": "6520",
    "sourceRegionalAssociation": "Association cantonale genevoise de football",
    "sourceAssociationCode": "ACGF",
    "regionalAssociation": "ACGF",
    "clubUrl": "https://www.acgf.ch/desktopdefault.aspx/tabid-1241/v-906077/"
  },
  {
    "name": "FC Collex-Bossy",
    "sfvClubNumber": "6547",
    "sourceRegionalAssociation": "Association cantonale genevoise de football",
    "sourceAssociationCode": "ACGF",
    "regionalAssociation": "ACGF",
    "clubUrl": "https://www.al-la.ch/desktopdefault.aspx/tabid-1221/v-893/"
  },
  {
    "name": "FC Donzelle",
    "sfvClubNumber": "6109",
    "sourceRegionalAssociation": "Association cantonale genevoise de football",
    "sourceAssociationCode": "ACGF",
    "regionalAssociation": "ACGF",
    "clubUrl": "https://www.acgf.ch/desktopdefault.aspx/tabid-1241/v-833/"
  },
  {
    "name": "FC Etoile-Laconnex",
    "sfvClubNumber": "6533",
    "sourceRegionalAssociation": "Association cantonale genevoise de football",
    "sourceAssociationCode": "ACGF",
    "regionalAssociation": "ACGF",
    "clubUrl": "https://www.acgf.ch/desktopdefault.aspx/tabid-1241/v-879/"
  },
  {
    "name": "FC Famalicão de Genève",
    "sfvClubNumber": "6119",
    "sourceRegionalAssociation": "Association cantonale genevoise de football",
    "sourceAssociationCode": "ACGF",
    "regionalAssociation": "ACGF",
    "clubUrl": "https://www.acgf.ch/desktopdefault.aspx/tabid-1241/v-843/"
  },
  {
    "name": "FC Geneva",
    "sfvClubNumber": "6113",
    "sourceRegionalAssociation": "Association cantonale genevoise de football",
    "sourceAssociationCode": "ACGF",
    "regionalAssociation": "ACGF",
    "clubUrl": "https://www.acgf.ch/desktopdefault.aspx/tabid-1241/v-837/"
  },
  {
    "name": "FC Genève United",
    "sfvClubNumber": "6148",
    "sourceRegionalAssociation": "Association cantonale genevoise de football",
    "sourceAssociationCode": "ACGF",
    "regionalAssociation": "ACGF",
    "clubUrl": "https://www.acgf.ch/desktopdefault.aspx/tabid-1241/v-478027/"
  },
  {
    "name": "FC Grand-Saconnex",
    "sfvClubNumber": "6526",
    "sourceRegionalAssociation": "Association cantonale genevoise de football",
    "sourceAssociationCode": "ACGF",
    "regionalAssociation": "ACGF",
    "clubUrl": "https://www.el-pl.ch/desktopdefault.aspx/tabid-1212/v-877/"
  },
  {
    "name": "FC Hispania",
    "sfvClubNumber": "6132",
    "sourceRegionalAssociation": "Association cantonale genevoise de football",
    "sourceAssociationCode": "ACGF",
    "regionalAssociation": "ACGF",
    "clubUrl": "https://www.acgf.ch/desktopdefault.aspx/tabid-1241/v-856/"
  },
  {
    "name": "FC Kosova",
    "sfvClubNumber": "6150",
    "sourceRegionalAssociation": "Association cantonale genevoise de football",
    "sourceAssociationCode": "ACGF",
    "regionalAssociation": "ACGF",
    "clubUrl": "https://www.acgf.ch/desktopdefault.aspx/tabid-1241/v-778500/"
  },
  {
    "name": "FC Onex",
    "sfvClubNumber": "6536",
    "sourceRegionalAssociation": "Association cantonale genevoise de football",
    "sourceAssociationCode": "ACGF",
    "regionalAssociation": "ACGF",
    "clubUrl": "https://www.acgf.ch/desktopdefault.aspx/tabid-1241/v-882/"
  },
  {
    "name": "FC Osas",
    "sfvClubNumber": "6152",
    "sourceRegionalAssociation": "Association cantonale genevoise de football",
    "sourceAssociationCode": "ACGF",
    "regionalAssociation": "ACGF",
    "clubUrl": "https://www.acgf.ch/desktopdefault.aspx/tabid-1241/v-967921/"
  },
  {
    "name": "FC Perly-Certoux",
    "sfvClubNumber": "6545",
    "sourceRegionalAssociation": "Association cantonale genevoise de football",
    "sourceAssociationCode": "ACGF",
    "regionalAssociation": "ACGF",
    "clubUrl": "https://www.acgf.ch/desktopdefault.aspx/tabid-1241/v-891/"
  },
  {
    "name": "FC Plan-les-Ouates",
    "sfvClubNumber": "6537",
    "sourceRegionalAssociation": "Association cantonale genevoise de football",
    "sourceAssociationCode": "ACGF",
    "regionalAssociation": "ACGF",
    "clubUrl": "https://www.acgf.ch/desktopdefault.aspx/tabid-1241/v-883/"
  },
  {
    "name": "FC Puplinge",
    "sfvClubNumber": "6538",
    "sourceRegionalAssociation": "Association cantonale genevoise de football",
    "sourceAssociationCode": "ACGF",
    "regionalAssociation": "ACGF",
    "clubUrl": "https://www.acgf.ch/desktopdefault.aspx/tabid-1241/v-884/"
  },
  {
    "name": "FC Rapid-Jonction-Bosna",
    "sfvClubNumber": "6146",
    "sourceRegionalAssociation": "Association cantonale genevoise de football",
    "sourceAssociationCode": "ACGF",
    "regionalAssociation": "ACGF",
    "clubUrl": "https://www.acgf.ch/desktopdefault.aspx/tabid-1241/v-478026/"
  },
  {
    "name": "FC Rhexia-Vessy",
    "sfvClubNumber": "6123",
    "sourceRegionalAssociation": "Association cantonale genevoise de football",
    "sourceAssociationCode": "ACGF",
    "regionalAssociation": "ACGF",
    "clubUrl": "https://www.acgf.ch/desktopdefault.aspx/tabid-1241/v-847/"
  },
  {
    "name": "FC Saint-Paul",
    "sfvClubNumber": "6542",
    "sourceRegionalAssociation": "Association cantonale genevoise de football",
    "sourceAssociationCode": "ACGF",
    "regionalAssociation": "ACGF",
    "clubUrl": "https://www.acgf.ch/desktopdefault.aspx/tabid-1241/v-888/"
  },
  {
    "name": "FC Satigny",
    "sfvClubNumber": "6539",
    "sourceRegionalAssociation": "Association cantonale genevoise de football",
    "sourceAssociationCode": "ACGF",
    "regionalAssociation": "ACGF",
    "clubUrl": "https://www.acgf.ch/desktopdefault.aspx/tabid-1241/v-885/"
  },
  {
    "name": "FC Stade Francais",
    "sfvClubNumber": "6127",
    "sourceRegionalAssociation": "Association cantonale genevoise de football",
    "sourceAssociationCode": "ACGF",
    "regionalAssociation": "ACGF",
    "clubUrl": "https://www.acgf.ch/desktopdefault.aspx/tabid-1241/v-851/"
  },
  {
    "name": "FC Union Sud Américaine",
    "sfvClubNumber": "6134",
    "sourceRegionalAssociation": "Association cantonale genevoise de football",
    "sourceAssociationCode": "ACGF",
    "regionalAssociation": "ACGF",
    "clubUrl": "https://www.acgf.ch/desktopdefault.aspx/tabid-1241/v-858/"
  },
  {
    "name": "FC Vernier",
    "sfvClubNumber": "6540",
    "sourceRegionalAssociation": "Association cantonale genevoise de football",
    "sourceAssociationCode": "ACGF",
    "regionalAssociation": "ACGF",
    "clubUrl": "https://www.al-la.ch/desktopdefault.aspx/tabid-1221/v-886/"
  },
  {
    "name": "FC Versoix",
    "sfvClubNumber": "6541",
    "sourceRegionalAssociation": "Association cantonale genevoise de football",
    "sourceAssociationCode": "ACGF",
    "regionalAssociation": "ACGF",
    "clubUrl": "https://www.acgf.ch/desktopdefault.aspx/tabid-1241/v-887/"
  },
  {
    "name": "FC Veyrier Sports",
    "sfvClubNumber": "6543",
    "sourceRegionalAssociation": "Association cantonale genevoise de football",
    "sourceAssociationCode": "ACGF",
    "regionalAssociation": "ACGF",
    "clubUrl": "https://www.al-la.ch/desktopdefault.aspx/tabid-1221/v-889/"
  },
  {
    "name": "FC Viseu-Genève",
    "sfvClubNumber": "6137",
    "sourceRegionalAssociation": "Association cantonale genevoise de football",
    "sourceAssociationCode": "ACGF",
    "regionalAssociation": "ACGF",
    "clubUrl": "https://www.acgf.ch/desktopdefault.aspx/tabid-1241/v-861/"
  },
  {
    "name": "Lancy FC",
    "sfvClubNumber": "6550",
    "sourceRegionalAssociation": "Association cantonale genevoise de football",
    "sourceAssociationCode": "ACGF",
    "regionalAssociation": "ACGF",
    "clubUrl": "https://www.el-pl.ch/desktopdefault.aspx/tabid-1212/v-1047707/"
  },
  {
    "name": "Lancy-Florimont FC",
    "sfvClubNumber": "6552",
    "sourceRegionalAssociation": "Association cantonale genevoise de football",
    "sourceAssociationCode": "ACGF",
    "regionalAssociation": "ACGF",
    "clubUrl": "https://www.acgf.ch/desktopdefault.aspx/tabid-1241/v-1047545/"
  },
  {
    "name": "Lancy-Fraisiers FC",
    "sfvClubNumber": "6551",
    "sourceRegionalAssociation": "Association cantonale genevoise de football",
    "sourceAssociationCode": "ACGF",
    "regionalAssociation": "ACGF",
    "clubUrl": "https://www.acgf.ch/desktopdefault.aspx/tabid-1241/v-1047543/"
  },
  {
    "name": "Meyrin FC",
    "sfvClubNumber": "6535",
    "sourceRegionalAssociation": "Association cantonale genevoise de football",
    "sourceAssociationCode": "ACGF",
    "regionalAssociation": "ACGF",
    "clubUrl": "https://www.el-pl.ch/desktopdefault.aspx/tabid-1212/v-881/"
  },
  {
    "name": "Olympique de Tambourine",
    "sfvClubNumber": "6135",
    "sourceRegionalAssociation": "Association cantonale genevoise de football",
    "sourceAssociationCode": "ACGF",
    "regionalAssociation": "ACGF",
    "clubUrl": "https://www.acgf.ch/desktopdefault.aspx/tabid-1241/v-859/"
  },
  {
    "name": "Servette Football Club 1890 SA",
    "sfvClubNumber": "6700",
    "sourceRegionalAssociation": "Association cantonale genevoise de football",
    "sourceAssociationCode": "ACGF",
    "regionalAssociation": "ACGF",
    "clubUrl": "https://www.acgf.ch/desktopdefault.aspx/tabid-1241/v-919207/"
  },
  {
    "name": "Servette Football Club Chênois Féminin",
    "sfvClubNumber": "6549",
    "sourceRegionalAssociation": "Association cantonale genevoise de football",
    "sourceAssociationCode": "ACGF",
    "regionalAssociation": "ACGF",
    "clubUrl": "https://www.acgf.ch/desktopdefault.aspx/tabid-1241/v-1047533/"
  },
  {
    "name": "Signal FC Bernex-Confignon",
    "sfvClubNumber": "6101",
    "sourceRegionalAssociation": "Association cantonale genevoise de football",
    "sourceAssociationCode": "ACGF",
    "regionalAssociation": "ACGF",
    "clubUrl": "https://www.al-la.ch/desktopdefault.aspx/tabid-1221/v-825/"
  },
  {
    "name": "Sporting Futebol Clube",
    "sfvClubNumber": "6140",
    "sourceRegionalAssociation": "Association cantonale genevoise de football",
    "sourceAssociationCode": "ACGF",
    "regionalAssociation": "ACGF",
    "clubUrl": "https://www.acgf.ch/desktopdefault.aspx/tabid-1241/v-864/"
  },
  {
    "name": "SRD Galaica Onex",
    "sfvClubNumber": "6546",
    "sourceRegionalAssociation": "Association cantonale genevoise de football",
    "sourceAssociationCode": "ACGF",
    "regionalAssociation": "ACGF",
    "clubUrl": "https://www.acgf.ch/desktopdefault.aspx/tabid-1241/v-892/"
  },
  {
    "name": "Team Ecolint",
    "sfvClubNumber": "6508",
    "sourceRegionalAssociation": "Association cantonale genevoise de football",
    "sourceAssociationCode": "ACGF",
    "regionalAssociation": "ACGF",
    "clubUrl": "https://www.acgf.ch/desktopdefault.aspx/tabid-1241/v-1804534/"
  },
  {
    "name": "Urania Genève Sport",
    "sfvClubNumber": "6130",
    "sourceRegionalAssociation": "Association cantonale genevoise de football",
    "sourceAssociationCode": "ACGF",
    "regionalAssociation": "ACGF",
    "clubUrl": "https://www.al-la.ch/desktopdefault.aspx/tabid-1221/v-854/"
  },
  {
    "name": "US Carouge FC",
    "sfvClubNumber": "6518",
    "sourceRegionalAssociation": "Association cantonale genevoise de football",
    "sourceAssociationCode": "ACGF",
    "regionalAssociation": "ACGF",
    "clubUrl": "https://www.acgf.ch/desktopdefault.aspx/tabid-1241/v-875/"
  },
  {
    "name": "US Colorado",
    "sfvClubNumber": "6102",
    "sourceRegionalAssociation": "Association cantonale genevoise de football",
    "sourceAssociationCode": "ACGF",
    "regionalAssociation": "ACGF",
    "clubUrl": "https://www.acgf.ch/desktopdefault.aspx/tabid-1241/v-826/"
  },
  {
    "name": "US Genève-Poste FC",
    "sfvClubNumber": "6120",
    "sourceRegionalAssociation": "Association cantonale genevoise de football",
    "sourceAssociationCode": "ACGF",
    "regionalAssociation": "ACGF",
    "clubUrl": "https://www.acgf.ch/desktopdefault.aspx/tabid-1241/v-844/"
  },
  {
    "name": "US Genève-Ville",
    "sfvClubNumber": "6136",
    "sourceRegionalAssociation": "Association cantonale genevoise de football",
    "sourceAssociationCode": "ACGF",
    "regionalAssociation": "ACGF",
    "clubUrl": "https://www.acgf.ch/desktopdefault.aspx/tabid-1241/v-860/"
  },
  {
    "name": "US Lecce Genève",
    "sfvClubNumber": "6125",
    "sourceRegionalAssociation": "Association cantonale genevoise de football",
    "sourceAssociationCode": "ACGF",
    "regionalAssociation": "ACGF",
    "clubUrl": "https://www.acgf.ch/desktopdefault.aspx/tabid-1241/v-849/"
  },
  {
    "name": "US Meinier",
    "sfvClubNumber": "6534",
    "sourceRegionalAssociation": "Association cantonale genevoise de football",
    "sourceAssociationCode": "ACGF",
    "regionalAssociation": "ACGF",
    "clubUrl": "https://www.acgf.ch/desktopdefault.aspx/tabid-1241/v-880/"
  },
  {
    "name": "USI Azzurri GE",
    "sfvClubNumber": "6104",
    "sourceRegionalAssociation": "Association cantonale genevoise de football",
    "sourceAssociationCode": "ACGF",
    "regionalAssociation": "ACGF",
    "clubUrl": "https://www.el-pl.ch/desktopdefault.aspx/tabid-1212/v-828/"
  },
  {
    "name": "AF Lausanne Université Club-Dorigny",
    "sfvClubNumber": "9178",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1209/"
  },
  {
    "name": "AS FC Napoli Vevey",
    "sfvClubNumber": "9166",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1197/"
  },
  {
    "name": "AS Haute-Broye",
    "sfvClubNumber": "9078",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1109/"
  },
  {
    "name": "Association cantonale vaudoise de football",
    "sfvClubNumber": "9000",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-624320/"
  },
  {
    "name": "Association Yverdon Sport",
    "sfvClubNumber": "9203",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1143/"
  },
  {
    "name": "Club Lusitano Gland",
    "sfvClubNumber": "9179",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1210/"
  },
  {
    "name": "CS Chavannes Epenex",
    "sfvClubNumber": "9019",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1050/"
  },
  {
    "name": "CS La Tour-de-Peilz",
    "sfvClubNumber": "9105",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1136/"
  },
  {
    "name": "CS Ollon",
    "sfvClubNumber": "9076",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1107/"
  },
  {
    "name": "Elitix Football Club Lausanne",
    "sfvClubNumber": "9224",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1823540/"
  },
  {
    "name": "ES Malley",
    "sfvClubNumber": "9056",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1087/"
  },
  {
    "name": "FC Aigle",
    "sfvClubNumber": "9001",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1032/"
  },
  {
    "name": "FC Amical Saint-Prex",
    "sfvClubNumber": "9098",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://www.el-pl.ch/desktopdefault.aspx/tabid-1212/v-1129/"
  },
  {
    "name": "FC Arnex",
    "sfvClubNumber": "9150",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1181/"
  },
  {
    "name": "FC Assens",
    "sfvClubNumber": "9004",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1035/"
  },
  {
    "name": "FC Atlantic Vevey",
    "sfvClubNumber": "9147",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1178/"
  },
  {
    "name": "FC Azzurri 90 Lausanne",
    "sfvClubNumber": "9127",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1158/"
  },
  {
    "name": "FC Azzurri Yverdon",
    "sfvClubNumber": "9126",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1157/"
  },
  {
    "name": "FC Baulmes",
    "sfvClubNumber": "9007",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1038/"
  },
  {
    "name": "FC Bavois",
    "sfvClubNumber": "9008",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://www.el-pl.ch/desktopdefault.aspx/tabid-1212/v-1039/"
  },
  {
    "name": "FC Bercher",
    "sfvClubNumber": "9009",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1040/"
  },
  {
    "name": "FC Bex",
    "sfvClubNumber": "9010",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1041/"
  },
  {
    "name": "FC Bosna-Yverdon",
    "sfvClubNumber": "9201",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-653516/"
  },
  {
    "name": "FC Bottens",
    "sfvClubNumber": "9013",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1044/"
  },
  {
    "name": "FC Bursins-Rolle-Perroy",
    "sfvClubNumber": "9213",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1006765/"
  },
  {
    "name": "FC Bussigny",
    "sfvClubNumber": "9015",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1046/"
  },
  {
    "name": "FC Centre Portugais d'Yverdon",
    "sfvClubNumber": "9192",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-543796/"
  },
  {
    "name": "FC Champagne Sports",
    "sfvClubNumber": "9121",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://www.al-la.ch/desktopdefault.aspx/tabid-1221/v-1152/"
  },
  {
    "name": "FC Champvent",
    "sfvClubNumber": "9016",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1047/"
  },
  {
    "name": "FC Chavannes-le-Chêne",
    "sfvClubNumber": "9018",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1049/"
  },
  {
    "name": "FC Chavornay Sports",
    "sfvClubNumber": "9020",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1051/"
  },
  {
    "name": "FC Cheseaux",
    "sfvClubNumber": "9160",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1191/"
  },
  {
    "name": "FC Chile Sport",
    "sfvClubNumber": "9177",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1208/"
  },
  {
    "name": "FC Chêne Aubonne",
    "sfvClubNumber": "9005",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1036/"
  },
  {
    "name": "FC Concordia Lausanne",
    "sfvClubNumber": "9053",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://www.al-la.ch/desktopdefault.aspx/tabid-1221/v-1084/"
  },
  {
    "name": "FC Corcelles-Payerne",
    "sfvClubNumber": "9025",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1056/"
  },
  {
    "name": "FC Cossonay",
    "sfvClubNumber": "9026",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1057/"
  },
  {
    "name": "FC Crans",
    "sfvClubNumber": "9027",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1058/"
  },
  {
    "name": "FC Crissier",
    "sfvClubNumber": "9028",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1059/"
  },
  {
    "name": "FC Cugy",
    "sfvClubNumber": "9124",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1155/"
  },
  {
    "name": "FC Dardania Lausanne",
    "sfvClubNumber": "9130",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1161/"
  },
  {
    "name": "FC Divonne",
    "sfvClubNumber": "9171",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1202/"
  },
  {
    "name": "FC Donneloye",
    "sfvClubNumber": "9034",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1065/"
  },
  {
    "name": "FC Echallens Région",
    "sfvClubNumber": "9035",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://www.el-pl.ch/desktopdefault.aspx/tabid-1212/v-1066/"
  },
  {
    "name": "FC Echandens",
    "sfvClubNumber": "9036",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1067/"
  },
  {
    "name": "FC Echichens",
    "sfvClubNumber": "9128",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1159/"
  },
  {
    "name": "FC Ecublens",
    "sfvClubNumber": "9037",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1068/"
  },
  {
    "name": "FC Epalinges",
    "sfvClubNumber": "9038",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1069/"
  },
  {
    "name": "FC Ependes",
    "sfvClubNumber": "9039",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1070/"
  },
  {
    "name": "FC Etoile Bonvillars",
    "sfvClubNumber": "9012",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1043/"
  },
  {
    "name": "FC Etoile-Broye",
    "sfvClubNumber": "9185",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1216/"
  },
  {
    "name": "FC Etoy",
    "sfvClubNumber": "9139",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1170/"
  },
  {
    "name": "FC Fey Sports",
    "sfvClubNumber": "9115",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1146/"
  },
  {
    "name": "FC Forward-Morges",
    "sfvClubNumber": "9073",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1104/"
  },
  {
    "name": "FC Froideville",
    "sfvClubNumber": "9041",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1072/"
  },
  {
    "name": "FC Genolier-Begnins",
    "sfvClubNumber": "9042",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1073/"
  },
  {
    "name": "FC Gimel-Bière",
    "sfvClubNumber": "9011",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1042/"
  },
  {
    "name": "FC Gingins",
    "sfvClubNumber": "9045",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1076/"
  },
  {
    "name": "FC Gland",
    "sfvClubNumber": "9046",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1077/"
  },
  {
    "name": "FC Grandson-Tuileries",
    "sfvClubNumber": "9106",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1137/"
  },
  {
    "name": "FC Granges-Marnand",
    "sfvClubNumber": "9048",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1079/"
  },
  {
    "name": "FC Haut-Jura",
    "sfvClubNumber": "9156",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1187/"
  },
  {
    "name": "FC Hermandad A.P.N.",
    "sfvClubNumber": "9154",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1185/"
  },
  {
    "name": "FC Iliria Payerne",
    "sfvClubNumber": "9212",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1006676/"
  },
  {
    "name": "FC Italia Nyon",
    "sfvClubNumber": "9043",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1074/"
  },
  {
    "name": "FC Jorat-Mézières",
    "sfvClubNumber": "9067",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1098/"
  },
  {
    "name": "FC Kurde Lausanne",
    "sfvClubNumber": "9182",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1213/"
  },
  {
    "name": "FC La Sarraz-Eclépens",
    "sfvClubNumber": "9101",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1132/"
  },
  {
    "name": "FC Lausanne-Sport",
    "sfvClubNumber": "9197",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-614801/"
  },
  {
    "name": "FC Le Mont",
    "sfvClubNumber": "9070",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1101/"
  },
  {
    "name": "FC Le Talent",
    "sfvClubNumber": "9195",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-577170/"
  },
  {
    "name": "FC Leysin",
    "sfvClubNumber": "9174",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1205/"
  },
  {
    "name": "FC Lonay",
    "sfvClubNumber": "9064",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1095/"
  },
  {
    "name": "FC Lusitanos de Payerne",
    "sfvClubNumber": "9223",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1823538/"
  },
  {
    "name": "FC Lutry",
    "sfvClubNumber": "9066",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1097/"
  },
  {
    "name": "FC Mont-Goulin",
    "sfvClubNumber": "9181",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1212/"
  },
  {
    "name": "FC Montcherand",
    "sfvClubNumber": "9170",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1201/"
  },
  {
    "name": "FC Montreux-Sports",
    "sfvClubNumber": "9072",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1103/"
  },
  {
    "name": "FC Nord Gros de Vaud",
    "sfvClubNumber": "9194",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-577169/"
  },
  {
    "name": "FC Orbe",
    "sfvClubNumber": "9077",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1108/"
  },
  {
    "name": "FC Pied du Jura",
    "sfvClubNumber": "9199",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-653453/"
  },
  {
    "name": "FC Poliez-Pittet",
    "sfvClubNumber": "9086",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1117/"
  },
  {
    "name": "FC Prilly-Sports",
    "sfvClubNumber": "9088",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1119/"
  },
  {
    "name": "FC Puidoux-Chexbres",
    "sfvClubNumber": "9089",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1120/"
  },
  {
    "name": "FC Rances",
    "sfvClubNumber": "9143",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1174/"
  },
  {
    "name": "FC Rapid-Montreux",
    "sfvClubNumber": "9165",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1196/"
  },
  {
    "name": "FC Renens",
    "sfvClubNumber": "9092",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1123/"
  },
  {
    "name": "FC Roche",
    "sfvClubNumber": "9093",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1124/"
  },
  {
    "name": "FC Romanel",
    "sfvClubNumber": "9142",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1173/"
  },
  {
    "name": "FC Saint-Légier",
    "sfvClubNumber": "9097",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1128/"
  },
  {
    "name": "FC Saint-Sulpice",
    "sfvClubNumber": "9099",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1130/"
  },
  {
    "name": "FC Sainte-Croix/La Sagne",
    "sfvClubNumber": "9188",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-478030/"
  },
  {
    "name": "FC Savigny-Forel",
    "sfvClubNumber": "9141",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1172/"
  },
  {
    "name": "FC Slavia Lausanne",
    "sfvClubNumber": "9175",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1206/"
  },
  {
    "name": "FC SLO SA",
    "sfvClubNumber": "9702",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1456564/"
  },
  {
    "name": "FC Stade Nyonnais",
    "sfvClubNumber": "9075",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1106/"
  },
  {
    "name": "FC Stade Nyonnais SA",
    "sfvClubNumber": "9703",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1630344/"
  },
  {
    "name": "FC Stade-Lausanne-Ouchy",
    "sfvClubNumber": "9190",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-511830/"
  },
  {
    "name": "FC Stade-Payerne",
    "sfvClubNumber": "9082",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://www.el-pl.ch/desktopdefault.aspx/tabid-1212/v-1113/"
  },
  {
    "name": "FC Suchy-Sports",
    "sfvClubNumber": "9103",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1134/"
  },
  {
    "name": "FC Thierrens",
    "sfvClubNumber": "9159",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1190/"
  },
  {
    "name": "FC Tolochenaz",
    "sfvClubNumber": "9104",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1135/"
  },
  {
    "name": "FC Turc Lausanne",
    "sfvClubNumber": "9176",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1207/"
  },
  {
    "name": "FC Vallon du Nozon",
    "sfvClubNumber": "9221",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1495814/"
  },
  {
    "name": "FC Vallorbe-Ballaigues",
    "sfvClubNumber": "9186",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1217/"
  },
  {
    "name": "FC Vallée de Joux",
    "sfvClubNumber": "9102",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1133/"
  },
  {
    "name": "FC Valmont",
    "sfvClubNumber": "9117",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1148/"
  },
  {
    "name": "FC Venoge",
    "sfvClubNumber": "9193",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-543790/"
  },
  {
    "name": "FC Veyron-Venoge",
    "sfvClubNumber": "9187",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-478029/"
  },
  {
    "name": "FC Vignoble",
    "sfvClubNumber": "9032",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://www.al-la.ch/desktopdefault.aspx/tabid-1221/v-1063/"
  },
  {
    "name": "FC Villars-le-Terroir",
    "sfvClubNumber": "9116",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1147/"
  },
  {
    "name": "FC Villars-Tiercelin",
    "sfvClubNumber": "9110",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1141/"
  },
  {
    "name": "FC Yvonand",
    "sfvClubNumber": "9113",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1144/"
  },
  {
    "name": "FC Yvorne",
    "sfvClubNumber": "9114",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1145/"
  },
  {
    "name": "Futsal Club Gland",
    "sfvClubNumber": "9220",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1394372/"
  },
  {
    "name": "Lausanne Nord Academy",
    "sfvClubNumber": "9218",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1318106/"
  },
  {
    "name": "LS Vaud Foot SA",
    "sfvClubNumber": "9700",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-777823/"
  },
  {
    "name": "Ouest Lausanne",
    "sfvClubNumber": "9137",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1168/"
  },
  {
    "name": "Prangins Sport",
    "sfvClubNumber": "9087",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1118/"
  },
  {
    "name": "Pully Football",
    "sfvClubNumber": "9090",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://www.al-la.ch/desktopdefault.aspx/tabid-1221/v-1121/"
  },
  {
    "name": "Racing Club Lausanne",
    "sfvClubNumber": "9063",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://www.al-la.ch/desktopdefault.aspx/tabid-1221/v-1094/"
  },
  {
    "name": "Sport Lausanne Benfica",
    "sfvClubNumber": "9169",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1200/"
  },
  {
    "name": "Team Riviera-Chablais",
    "sfvClubNumber": "9222",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1823545/"
  },
  {
    "name": "US Portugaise",
    "sfvClubNumber": "9167",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1198/"
  },
  {
    "name": "US Terre Sainte",
    "sfvClubNumber": "9040",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://www.al-la.ch/desktopdefault.aspx/tabid-1221/v-1071/"
  },
  {
    "name": "Vevey-Sports",
    "sfvClubNumber": "9219",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://www.el-pl.ch/desktopdefault.aspx/tabid-1212/v-1364768/"
  },
  {
    "name": "Villeneuve-Sports",
    "sfvClubNumber": "9111",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-1142/"
  },
  {
    "name": "Yverdon Sport SA",
    "sfvClubNumber": "9701",
    "sourceRegionalAssociation": "Association cantonale vaudoise de football",
    "sourceAssociationCode": "ACVF",
    "regionalAssociation": "ACVF",
    "clubUrl": "https://acvf.football.ch/desktopdefault.aspx/tabid-1245/v-777843/"
  },
  {
    "name": "Aargauer Fussballverband",
    "sfvClubNumber": "1000",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-608694/"
  },
  {
    "name": "ASC Sanfelese Aarburg",
    "sfvClubNumber": "1082",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-317/"
  },
  {
    "name": "BSC Zelgli Aarau",
    "sfvClubNumber": "1100",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-692455/"
  },
  {
    "name": "Desportivo Portugues Aarburg",
    "sfvClubNumber": "1076",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-312/"
  },
  {
    "name": "FC Aarau 1902",
    "sfvClubNumber": "1001",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-237/"
  },
  {
    "name": "FC Aarau AG",
    "sfvClubNumber": "1700",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-777811/"
  },
  {
    "name": "FC Aarau Frauen",
    "sfvClubNumber": "1119",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-1315255/"
  },
  {
    "name": "FC Aarburg",
    "sfvClubNumber": "1056",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-292/"
  },
  {
    "name": "FC Ataspor",
    "sfvClubNumber": "1072",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-308/"
  },
  {
    "name": "FC Auenstein",
    "sfvClubNumber": "1058",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-294/"
  },
  {
    "name": "FC Baden 1897",
    "sfvClubNumber": "1002",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.el-pl.ch/desktopdefault.aspx/tabid-1212/v-238/"
  },
  {
    "name": "FC Beinwil am See",
    "sfvClubNumber": "1003",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-239/"
  },
  {
    "name": "FC Birr",
    "sfvClubNumber": "1057",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-293/"
  },
  {
    "name": "FC Bremgarten",
    "sfvClubNumber": "1005",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-241/"
  },
  {
    "name": "FC Brugg",
    "sfvClubNumber": "1006",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-242/"
  },
  {
    "name": "FC Buchs",
    "sfvClubNumber": "1007",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-243/"
  },
  {
    "name": "FC Bünz-Maiengrün",
    "sfvClubNumber": "1008",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-244/"
  },
  {
    "name": "FC Döttingen",
    "sfvClubNumber": "1009",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-245/"
  },
  {
    "name": "FC Eagles Aarau",
    "sfvClubNumber": "1108",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-1047518/"
  },
  {
    "name": "FC Energie Beznau",
    "sfvClubNumber": "1093",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-545040/"
  },
  {
    "name": "FC Entfelden",
    "sfvClubNumber": "1098",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-653439/"
  },
  {
    "name": "FC Erlinsbach",
    "sfvClubNumber": "1010",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-246/"
  },
  {
    "name": "FC Falke Lupfig",
    "sfvClubNumber": "1016",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-252/"
  },
  {
    "name": "FC Fislisbach",
    "sfvClubNumber": "1011",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-247/"
  },
  {
    "name": "FC Freienwil",
    "sfvClubNumber": "1123",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-1461150/"
  },
  {
    "name": "FC Frick",
    "sfvClubNumber": "1012",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-248/"
  },
  {
    "name": "FC Gontenschwil",
    "sfvClubNumber": "1013",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-249/"
  },
  {
    "name": "FC Gränichen",
    "sfvClubNumber": "1014",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-250/"
  },
  {
    "name": "FC Juventina Wettingen",
    "sfvClubNumber": "1069",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-305/"
  },
  {
    "name": "FC Kappelerhof",
    "sfvClubNumber": "1055",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-291/"
  },
  {
    "name": "FC Klingnau",
    "sfvClubNumber": "1017",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.al-la.ch/desktopdefault.aspx/tabid-1221/v-253/"
  },
  {
    "name": "FC Koblenz",
    "sfvClubNumber": "1018",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-254/"
  },
  {
    "name": "FC Kulm",
    "sfvClubNumber": "1125",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-1635850/"
  },
  {
    "name": "FC Kölliken",
    "sfvClubNumber": "1019",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-255/"
  },
  {
    "name": "FC Küttigen",
    "sfvClubNumber": "1063",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-299/"
  },
  {
    "name": "FC Leibstadt",
    "sfvClubNumber": "1073",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-309/"
  },
  {
    "name": "FC Lenzburg",
    "sfvClubNumber": "1021",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-257/"
  },
  {
    "name": "FC Ljiljan",
    "sfvClubNumber": "1103",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-851497/"
  },
  {
    "name": "FC Masis Aarau",
    "sfvClubNumber": "1080",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-316/"
  },
  {
    "name": "FC Meisterschwanden",
    "sfvClubNumber": "1022",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-258/"
  },
  {
    "name": "FC Mellingen",
    "sfvClubNumber": "1023",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-259/"
  },
  {
    "name": "FC Menzo Reinach",
    "sfvClubNumber": "1096",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-577165/"
  },
  {
    "name": "FC Merenschwand",
    "sfvClubNumber": "1097",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-614260/"
  },
  {
    "name": "FC Mladost Aarau",
    "sfvClubNumber": "1074",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-310/"
  },
  {
    "name": "FC Muhen",
    "sfvClubNumber": "1025",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-261/"
  },
  {
    "name": "FC Muri",
    "sfvClubNumber": "1026",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-262/"
  },
  {
    "name": "FC Mutschellen",
    "sfvClubNumber": "1061",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-297/"
  },
  {
    "name": "FC Neuenhof",
    "sfvClubNumber": "1027",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-263/"
  },
  {
    "name": "FC Niederlenz",
    "sfvClubNumber": "1030",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-266/"
  },
  {
    "name": "FC Niederwil",
    "sfvClubNumber": "1075",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-311/"
  },
  {
    "name": "FC Obersiggenthal",
    "sfvClubNumber": "1060",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-296/"
  },
  {
    "name": "FC Oftringen",
    "sfvClubNumber": "1032",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-268/"
  },
  {
    "name": "FC Othmarsingen",
    "sfvClubNumber": "1033",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-269/"
  },
  {
    "name": "FC Rohr",
    "sfvClubNumber": "1035",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-271/"
  },
  {
    "name": "FC Rothrist",
    "sfvClubNumber": "1036",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.al-la.ch/desktopdefault.aspx/tabid-1221/v-272/"
  },
  {
    "name": "FC Rupperswil",
    "sfvClubNumber": "1037",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-273/"
  },
  {
    "name": "FC Sarmenstorf",
    "sfvClubNumber": "1038",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-274/"
  },
  {
    "name": "FC Schinznach Bad",
    "sfvClubNumber": "1039",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-275/"
  },
  {
    "name": "FC Schönenwerd-Niedergösgen",
    "sfvClubNumber": "1107",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-1047694/"
  },
  {
    "name": "FC Seon",
    "sfvClubNumber": "1042",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-278/"
  },
  {
    "name": "FC Spreitenbach",
    "sfvClubNumber": "1043",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-279/"
  },
  {
    "name": "FC Suhr",
    "sfvClubNumber": "1044",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-280/"
  },
  {
    "name": "FC Suryoye Wasserschloss",
    "sfvClubNumber": "1118",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-1265552/"
  },
  {
    "name": "FC Turgi",
    "sfvClubNumber": "1045",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-281/"
  },
  {
    "name": "FC Tägerig",
    "sfvClubNumber": "1059",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-295/"
  },
  {
    "name": "FC Türkiyemspor",
    "sfvClubNumber": "1104",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-878234/"
  },
  {
    "name": "FC Veltheim",
    "sfvClubNumber": "1047",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-283/"
  },
  {
    "name": "FC Villmergen",
    "sfvClubNumber": "1048",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-284/"
  },
  {
    "name": "FC Wettingen",
    "sfvClubNumber": "1085",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-320/"
  },
  {
    "name": "FC Windisch",
    "sfvClubNumber": "1050",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-286/"
  },
  {
    "name": "FC Wohlen",
    "sfvClubNumber": "1051",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.el-pl.ch/desktopdefault.aspx/tabid-1212/v-287/"
  },
  {
    "name": "FC Würenlingen",
    "sfvClubNumber": "1067",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-303/"
  },
  {
    "name": "FFC Zofingen",
    "sfvClubNumber": "1121",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-1355720/"
  },
  {
    "name": "Friends United",
    "sfvClubNumber": "1110",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-984119/"
  },
  {
    "name": "Futsal Brugg",
    "sfvClubNumber": "1114",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-876921/"
  },
  {
    "name": "Futsal Maniacs",
    "sfvClubNumber": "1109",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-1047578/"
  },
  {
    "name": "HNK Adria Aarau",
    "sfvClubNumber": "1106",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-1006702/"
  },
  {
    "name": "Jester 04 Baden",
    "sfvClubNumber": "1112",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-944728/"
  },
  {
    "name": "Kellerämter FC",
    "sfvClubNumber": "1105",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-878278/"
  },
  {
    "name": "KF Liria",
    "sfvClubNumber": "1094",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-545041/"
  },
  {
    "name": "MBL Futsal",
    "sfvClubNumber": "1128",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-1823797/"
  },
  {
    "name": "MuchoTrafico Seetal CF",
    "sfvClubNumber": "1129",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-1823495/"
  },
  {
    "name": "SC Schöftland",
    "sfvClubNumber": "1040",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-276/"
  },
  {
    "name": "SC Seengen",
    "sfvClubNumber": "1041",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-277/"
  },
  {
    "name": "SC Zofingen",
    "sfvClubNumber": "1053",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-289/"
  },
  {
    "name": "SC Zurzach",
    "sfvClubNumber": "1054",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-290/"
  },
  {
    "name": "SV Würenlos",
    "sfvClubNumber": "1052",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-288/"
  },
  {
    "name": "Team Limmattal",
    "sfvClubNumber": "1124",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-1463668/"
  },
  {
    "name": "The Blues FC",
    "sfvClubNumber": "1122",
    "sourceRegionalAssociation": "Aargauer Fussballverband",
    "sourceAssociationCode": "AFV",
    "regionalAssociation": "AFV",
    "clubUrl": "https://www.afv.ch/desktopdefault.aspx/tabid-1228/v-1461139/"
  },
  {
    "name": "AS Vallée",
    "sfvClubNumber": "7839",
    "sourceRegionalAssociation": "Association neuchâteloise de football",
    "sourceAssociationCode": "ANF",
    "regionalAssociation": "ANF",
    "clubUrl": "https://anf.football.ch/desktopdefault.aspx/tabid-1243/v-959/"
  },
  {
    "name": "ASI Audax-Friul",
    "sfvClubNumber": "7028",
    "sourceRegionalAssociation": "Association neuchâteloise de football",
    "sourceAssociationCode": "ANF",
    "regionalAssociation": "ANF",
    "clubUrl": "https://anf.football.ch/desktopdefault.aspx/tabid-1243/v-922/"
  },
  {
    "name": "Association neuchâteloise de football",
    "sfvClubNumber": "7000",
    "sourceRegionalAssociation": "Association neuchâteloise de football",
    "sourceAssociationCode": "ANF",
    "regionalAssociation": "ANF",
    "clubUrl": "https://anf.football.ch/desktopdefault.aspx/tabid-1243/v-624319/"
  },
  {
    "name": "Cressier Sport 2019",
    "sfvClubNumber": "7074",
    "sourceRegionalAssociation": "Association neuchâteloise de football",
    "sourceAssociationCode": "ANF",
    "regionalAssociation": "ANF",
    "clubUrl": "https://anf.football.ch/desktopdefault.aspx/tabid-1243/v-1423356/"
  },
  {
    "name": "FC Bevaix",
    "sfvClubNumber": "7002",
    "sourceRegionalAssociation": "Association neuchâteloise de football",
    "sourceAssociationCode": "ANF",
    "regionalAssociation": "ANF",
    "clubUrl": "https://anf.football.ch/desktopdefault.aspx/tabid-1243/v-896/"
  },
  {
    "name": "FC Bosna Neuchâtel",
    "sfvClubNumber": "7062",
    "sourceRegionalAssociation": "Association neuchâteloise de football",
    "sourceAssociationCode": "ANF",
    "regionalAssociation": "ANF",
    "clubUrl": "https://www.al-la.ch/desktopdefault.aspx/tabid-1221/v-577181/"
  },
  {
    "name": "FC Boudry",
    "sfvClubNumber": "7003",
    "sourceRegionalAssociation": "Association neuchâteloise de football",
    "sourceAssociationCode": "ANF",
    "regionalAssociation": "ANF",
    "clubUrl": "https://anf.football.ch/desktopdefault.aspx/tabid-1243/v-897/"
  },
  {
    "name": "FC Béroche-Gorgier",
    "sfvClubNumber": "7034",
    "sourceRegionalAssociation": "Association neuchâteloise de football",
    "sourceAssociationCode": "ANF",
    "regionalAssociation": "ANF",
    "clubUrl": "https://anf.football.ch/desktopdefault.aspx/tabid-1243/v-928/"
  },
  {
    "name": "FC Bôle",
    "sfvClubNumber": "7045",
    "sourceRegionalAssociation": "Association neuchâteloise de football",
    "sourceAssociationCode": "ANF",
    "regionalAssociation": "ANF",
    "clubUrl": "https://www.al-la.ch/desktopdefault.aspx/tabid-1221/v-939/"
  },
  {
    "name": "FC Centre Portugais",
    "sfvClubNumber": "7029",
    "sourceRegionalAssociation": "Association neuchâteloise de football",
    "sourceAssociationCode": "ANF",
    "regionalAssociation": "ANF",
    "clubUrl": "https://anf.football.ch/desktopdefault.aspx/tabid-1243/v-923/"
  },
  {
    "name": "FC Coffrane",
    "sfvClubNumber": "7047",
    "sourceRegionalAssociation": "Association neuchâteloise de football",
    "sourceAssociationCode": "ANF",
    "regionalAssociation": "ANF",
    "clubUrl": "https://www.el-pl.ch/desktopdefault.aspx/tabid-1212/v-941/"
  },
  {
    "name": "FC Colombier",
    "sfvClubNumber": "7011",
    "sourceRegionalAssociation": "Association neuchâteloise de football",
    "sourceAssociationCode": "ANF",
    "regionalAssociation": "ANF",
    "clubUrl": "https://www.al-la.ch/desktopdefault.aspx/tabid-1221/v-905/"
  },
  {
    "name": "FC Corcelles Cormondrèche",
    "sfvClubNumber": "7016",
    "sourceRegionalAssociation": "Association neuchâteloise de football",
    "sourceAssociationCode": "ANF",
    "regionalAssociation": "ANF",
    "clubUrl": "https://anf.football.ch/desktopdefault.aspx/tabid-1243/v-910/"
  },
  {
    "name": "FC Cornaux",
    "sfvClubNumber": "7053",
    "sourceRegionalAssociation": "Association neuchâteloise de football",
    "sourceAssociationCode": "ANF",
    "regionalAssociation": "ANF",
    "clubUrl": "https://anf.football.ch/desktopdefault.aspx/tabid-1243/v-947/"
  },
  {
    "name": "FC Cortaillod",
    "sfvClubNumber": "7012",
    "sourceRegionalAssociation": "Association neuchâteloise de football",
    "sourceAssociationCode": "ANF",
    "regionalAssociation": "ANF",
    "clubUrl": "https://anf.football.ch/desktopdefault.aspx/tabid-1243/v-906/"
  },
  {
    "name": "FC Deportivo",
    "sfvClubNumber": "7010",
    "sourceRegionalAssociation": "Association neuchâteloise de football",
    "sourceAssociationCode": "ANF",
    "regionalAssociation": "ANF",
    "clubUrl": "https://anf.football.ch/desktopdefault.aspx/tabid-1243/v-904/"
  },
  {
    "name": "FC Erguël",
    "sfvClubNumber": "7836",
    "sourceRegionalAssociation": "Association neuchâteloise de football",
    "sourceAssociationCode": "ANF",
    "regionalAssociation": "ANF",
    "clubUrl": "https://anf.football.ch/desktopdefault.aspx/tabid-1243/v-956/"
  },
  {
    "name": "FC Espagnol Neuchâtel",
    "sfvClubNumber": "7031",
    "sourceRegionalAssociation": "Association neuchâteloise de football",
    "sourceAssociationCode": "ANF",
    "regionalAssociation": "ANF",
    "clubUrl": "https://anf.football.ch/desktopdefault.aspx/tabid-1243/v-925/"
  },
  {
    "name": "FC Etoile-Sporting",
    "sfvClubNumber": "7006",
    "sourceRegionalAssociation": "Association neuchâteloise de football",
    "sourceAssociationCode": "ANF",
    "regionalAssociation": "ANF",
    "clubUrl": "https://anf.football.ch/desktopdefault.aspx/tabid-1243/v-900/"
  },
  {
    "name": "FC Floria",
    "sfvClubNumber": "7007",
    "sourceRegionalAssociation": "Association neuchâteloise de football",
    "sourceAssociationCode": "ANF",
    "regionalAssociation": "ANF",
    "clubUrl": "https://anf.football.ch/desktopdefault.aspx/tabid-1243/v-901/"
  },
  {
    "name": "FC Hauterive",
    "sfvClubNumber": "7023",
    "sourceRegionalAssociation": "Association neuchâteloise de football",
    "sourceAssociationCode": "ANF",
    "regionalAssociation": "ANF",
    "clubUrl": "https://anf.football.ch/desktopdefault.aspx/tabid-1243/v-917/"
  },
  {
    "name": "FC Helvetia Neuchâtel",
    "sfvClubNumber": "7046",
    "sourceRegionalAssociation": "Association neuchâteloise de football",
    "sourceAssociationCode": "ANF",
    "regionalAssociation": "ANF",
    "clubUrl": "https://anf.football.ch/desktopdefault.aspx/tabid-1243/v-940/"
  },
  {
    "name": "FC Kosova Neuchâtel",
    "sfvClubNumber": "7060",
    "sourceRegionalAssociation": "Association neuchâteloise de football",
    "sourceAssociationCode": "ANF",
    "regionalAssociation": "ANF",
    "clubUrl": "https://anf.football.ch/desktopdefault.aspx/tabid-1243/v-954/"
  },
  {
    "name": "FC La Chaux-de-Fonds",
    "sfvClubNumber": "7005",
    "sourceRegionalAssociation": "Association neuchâteloise de football",
    "sourceAssociationCode": "ANF",
    "regionalAssociation": "ANF",
    "clubUrl": "https://www.el-pl.ch/desktopdefault.aspx/tabid-1212/v-899/"
  },
  {
    "name": "FC La Sagne",
    "sfvClubNumber": "7038",
    "sourceRegionalAssociation": "Association neuchâteloise de football",
    "sourceAssociationCode": "ANF",
    "regionalAssociation": "ANF",
    "clubUrl": "https://anf.football.ch/desktopdefault.aspx/tabid-1243/v-932/"
  },
  {
    "name": "FC Le Communal Sport Le Locle",
    "sfvClubNumber": "7073",
    "sourceRegionalAssociation": "Association neuchâteloise de football",
    "sourceAssociationCode": "ANF",
    "regionalAssociation": "ANF",
    "clubUrl": "https://anf.football.ch/desktopdefault.aspx/tabid-1243/v-1369393/"
  },
  {
    "name": "FC Le Landeron",
    "sfvClubNumber": "7024",
    "sourceRegionalAssociation": "Association neuchâteloise de football",
    "sourceAssociationCode": "ANF",
    "regionalAssociation": "ANF",
    "clubUrl": "https://anf.football.ch/desktopdefault.aspx/tabid-1243/v-918/"
  },
  {
    "name": "FC Le Locle",
    "sfvClubNumber": "7025",
    "sourceRegionalAssociation": "Association neuchâteloise de football",
    "sourceAssociationCode": "ANF",
    "regionalAssociation": "ANF",
    "clubUrl": "https://anf.football.ch/desktopdefault.aspx/tabid-1243/v-919/"
  },
  {
    "name": "FC Le Parc",
    "sfvClubNumber": "7008",
    "sourceRegionalAssociation": "Association neuchâteloise de football",
    "sourceAssociationCode": "ANF",
    "regionalAssociation": "ANF",
    "clubUrl": "https://anf.football.ch/desktopdefault.aspx/tabid-1243/v-902/"
  },
  {
    "name": "FC Les Bois",
    "sfvClubNumber": "7838",
    "sourceRegionalAssociation": "Association neuchâteloise de football",
    "sourceAssociationCode": "ANF",
    "regionalAssociation": "ANF",
    "clubUrl": "https://anf.football.ch/desktopdefault.aspx/tabid-1243/v-958/"
  },
  {
    "name": "FC Les Brenets",
    "sfvClubNumber": "7013",
    "sourceRegionalAssociation": "Association neuchâteloise de football",
    "sourceAssociationCode": "ANF",
    "regionalAssociation": "ANF",
    "clubUrl": "https://anf.football.ch/desktopdefault.aspx/tabid-1243/v-907/"
  },
  {
    "name": "FC Les Ponts-de-Martel",
    "sfvClubNumber": "7050",
    "sourceRegionalAssociation": "Association neuchâteloise de football",
    "sourceAssociationCode": "ANF",
    "regionalAssociation": "ANF",
    "clubUrl": "https://anf.football.ch/desktopdefault.aspx/tabid-1243/v-944/"
  },
  {
    "name": "FC Lignières",
    "sfvClubNumber": "7044",
    "sourceRegionalAssociation": "Association neuchâteloise de football",
    "sourceAssociationCode": "ANF",
    "regionalAssociation": "ANF",
    "clubUrl": "https://anf.football.ch/desktopdefault.aspx/tabid-1243/v-938/"
  },
  {
    "name": "FC Lusitanos",
    "sfvClubNumber": "7058",
    "sourceRegionalAssociation": "Association neuchâteloise de football",
    "sourceAssociationCode": "ANF",
    "regionalAssociation": "ANF",
    "clubUrl": "https://anf.football.ch/desktopdefault.aspx/tabid-1243/v-952/"
  },
  {
    "name": "FC Marin-Sports",
    "sfvClubNumber": "7043",
    "sourceRegionalAssociation": "Association neuchâteloise de football",
    "sourceAssociationCode": "ANF",
    "regionalAssociation": "ANF",
    "clubUrl": "https://anf.football.ch/desktopdefault.aspx/tabid-1243/v-937/"
  },
  {
    "name": "FC Môtiers",
    "sfvClubNumber": "7027",
    "sourceRegionalAssociation": "Association neuchâteloise de football",
    "sourceAssociationCode": "ANF",
    "regionalAssociation": "ANF",
    "clubUrl": "https://anf.football.ch/desktopdefault.aspx/tabid-1243/v-921/"
  },
  {
    "name": "FC Peseux Comète",
    "sfvClubNumber": "7033",
    "sourceRegionalAssociation": "Association neuchâteloise de football",
    "sourceAssociationCode": "ANF",
    "regionalAssociation": "ANF",
    "clubUrl": "https://anf.football.ch/desktopdefault.aspx/tabid-1243/v-927/"
  },
  {
    "name": "FC Saint-Blaise",
    "sfvClubNumber": "7035",
    "sourceRegionalAssociation": "Association neuchâteloise de football",
    "sourceAssociationCode": "ANF",
    "regionalAssociation": "ANF",
    "clubUrl": "https://www.al-la.ch/desktopdefault.aspx/tabid-1221/v-929/"
  },
  {
    "name": "FC Superga",
    "sfvClubNumber": "7009",
    "sourceRegionalAssociation": "Association neuchâteloise de football",
    "sourceAssociationCode": "ANF",
    "regionalAssociation": "ANF",
    "clubUrl": "https://anf.football.ch/desktopdefault.aspx/tabid-1243/v-903/"
  },
  {
    "name": "FC Ticino",
    "sfvClubNumber": "7026",
    "sourceRegionalAssociation": "Association neuchâteloise de football",
    "sourceAssociationCode": "ANF",
    "regionalAssociation": "ANF",
    "clubUrl": "https://anf.football.ch/desktopdefault.aspx/tabid-1243/v-920/"
  },
  {
    "name": "FC Unine",
    "sfvClubNumber": "7066",
    "sourceRegionalAssociation": "Association neuchâteloise de football",
    "sourceAssociationCode": "ANF",
    "regionalAssociation": "ANF",
    "clubUrl": "https://anf.football.ch/desktopdefault.aspx/tabid-1243/v-1053961/"
  },
  {
    "name": "FC United Milvignes",
    "sfvClubNumber": "7075",
    "sourceRegionalAssociation": "Association neuchâteloise de football",
    "sourceAssociationCode": "ANF",
    "regionalAssociation": "ANF",
    "clubUrl": "https://anf.football.ch/desktopdefault.aspx/tabid-1243/v-1455774/"
  },
  {
    "name": "FC Val-de-Ruz",
    "sfvClubNumber": "7069",
    "sourceRegionalAssociation": "Association neuchâteloise de football",
    "sourceAssociationCode": "ANF",
    "regionalAssociation": "ANF",
    "clubUrl": "https://anf.football.ch/desktopdefault.aspx/tabid-1243/v-1258901/"
  },
  {
    "name": "FC Val-de-Travers",
    "sfvClubNumber": "7078",
    "sourceRegionalAssociation": "Association neuchâteloise de football",
    "sourceAssociationCode": "ANF",
    "regionalAssociation": "ANF",
    "clubUrl": "https://anf.football.ch/desktopdefault.aspx/tabid-1243/v-1699488/"
  },
  {
    "name": "NE Galaxy",
    "sfvClubNumber": "7077",
    "sourceRegionalAssociation": "Association neuchâteloise de football",
    "sourceAssociationCode": "ANF",
    "regionalAssociation": "ANF",
    "clubUrl": "https://anf.football.ch/desktopdefault.aspx/tabid-1243/v-1630097/"
  },
  {
    "name": "Neuchâtel City FC",
    "sfvClubNumber": "7068",
    "sourceRegionalAssociation": "Association neuchâteloise de football",
    "sourceAssociationCode": "ANF",
    "regionalAssociation": "ANF",
    "clubUrl": "https://anf.football.ch/desktopdefault.aspx/tabid-1243/v-1101000/"
  },
  {
    "name": "Neuchâtel Xamax 1912 SA",
    "sfvClubNumber": "7702",
    "sourceRegionalAssociation": "Association neuchâteloise de football",
    "sourceAssociationCode": "ANF",
    "regionalAssociation": "ANF",
    "clubUrl": "https://anf.football.ch/desktopdefault.aspx/tabid-1243/v-1315276/"
  },
  {
    "name": "Neuchâtel Xamax FCS",
    "sfvClubNumber": "7067",
    "sourceRegionalAssociation": "Association neuchâteloise de football",
    "sourceAssociationCode": "ANF",
    "regionalAssociation": "ANF",
    "clubUrl": "https://anf.football.ch/desktopdefault.aspx/tabid-1243/v-1084291/"
  },
  {
    "name": "US Villeret",
    "sfvClubNumber": "7835",
    "sourceRegionalAssociation": "Association neuchâteloise de football",
    "sourceAssociationCode": "ANF",
    "regionalAssociation": "ANF",
    "clubUrl": "https://anf.football.ch/desktopdefault.aspx/tabid-1243/v-955/"
  },
  {
    "name": "Académie Sportive St-Michel Fribourg",
    "sfvClubNumber": "5154",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-1461155/"
  },
  {
    "name": "Ajax Fribourg Futsal",
    "sfvClubNumber": "5146",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-944676/"
  },
  {
    "name": "Association fribourgeoise de football",
    "sfvClubNumber": "5000",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-624276/"
  },
  {
    "name": "Bulle Futsal's",
    "sfvClubNumber": "5157",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-1630113/"
  },
  {
    "name": "Bulle United Futsal",
    "sfvClubNumber": "5149",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-1228229/"
  },
  {
    "name": "CS Romontois",
    "sfvClubNumber": "5069",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.al-la.ch/desktopdefault.aspx/tabid-1221/v-762/"
  },
  {
    "name": "ES Belfaux",
    "sfvClubNumber": "5005",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-698/"
  },
  {
    "name": "FC Avenches",
    "sfvClubNumber": "5137",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-1037/"
  },
  {
    "name": "FC Bas-Gibloux",
    "sfvClubNumber": "5133",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-543782/"
  },
  {
    "name": "FC Billens",
    "sfvClubNumber": "5006",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-699/"
  },
  {
    "name": "FC Bossonnens",
    "sfvClubNumber": "5008",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-701/"
  },
  {
    "name": "FC Broc",
    "sfvClubNumber": "5009",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-702/"
  },
  {
    "name": "FC Brünisried",
    "sfvClubNumber": "5010",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-703/"
  },
  {
    "name": "FC Bulle",
    "sfvClubNumber": "5011",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.el-pl.ch/desktopdefault.aspx/tabid-1212/v-704/"
  },
  {
    "name": "FC Bösingen",
    "sfvClubNumber": "5007",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-700/"
  },
  {
    "name": "FC Central Fribourg",
    "sfvClubNumber": "5035",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-728/"
  },
  {
    "name": "FC Centre-Broye",
    "sfvClubNumber": "5151",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-1318597/"
  },
  {
    "name": "FC Charmey",
    "sfvClubNumber": "5117",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-809/"
  },
  {
    "name": "FC Château-d'Oex",
    "sfvClubNumber": "5127",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-819/"
  },
  {
    "name": "FC Châtel-St-Denis",
    "sfvClubNumber": "5014",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-707/"
  },
  {
    "name": "FC Châtonnaye/Middes",
    "sfvClubNumber": "5132",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-511899/"
  },
  {
    "name": "FC Corminboeuf",
    "sfvClubNumber": "5017",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-710/"
  },
  {
    "name": "FC Cottens",
    "sfvClubNumber": "5019",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-712/"
  },
  {
    "name": "FC Courgevaux",
    "sfvClubNumber": "5020",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-713/"
  },
  {
    "name": "FC Courtepin-Misery-Courtion",
    "sfvClubNumber": "5152",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-1366915/"
  },
  {
    "name": "FC Cressier",
    "sfvClubNumber": "5023",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-716/"
  },
  {
    "name": "FC Cudrefin",
    "sfvClubNumber": "5138",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-1062/"
  },
  {
    "name": "FC Cugy/Montet/Aumont/Murist",
    "sfvClubNumber": "5156",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.al-la.ch/desktopdefault.aspx/tabid-1221/v-1552816/"
  },
  {
    "name": "FC Domdidier",
    "sfvClubNumber": "5025",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-718/"
  },
  {
    "name": "FC Dompierre",
    "sfvClubNumber": "5026",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-719/"
  },
  {
    "name": "FC Estavayer-le-Gibloux",
    "sfvClubNumber": "5031",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-724/"
  },
  {
    "name": "FC Estavayer-le-Lac",
    "sfvClubNumber": "5032",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-725/"
  },
  {
    "name": "FC Etoile-Sport",
    "sfvClubNumber": "5103",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-795/"
  },
  {
    "name": "FC Farvagny/Ogoz",
    "sfvClubNumber": "5096",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.al-la.ch/desktopdefault.aspx/tabid-1221/v-788/"
  },
  {
    "name": "FC Fribourg",
    "sfvClubNumber": "5036",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-729/"
  },
  {
    "name": "FC Fétigny/Ménières",
    "sfvClubNumber": "5033",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-726/"
  },
  {
    "name": "FC Giffers-Tentlingen",
    "sfvClubNumber": "5038",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-731/"
  },
  {
    "name": "FC Givisiez",
    "sfvClubNumber": "5101",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-793/"
  },
  {
    "name": "FC Granges-Paccot",
    "sfvClubNumber": "5122",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-814/"
  },
  {
    "name": "FC Grolley",
    "sfvClubNumber": "5041",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-734/"
  },
  {
    "name": "FC Gruyère-Lac",
    "sfvClubNumber": "5139",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-653451/"
  },
  {
    "name": "FC Gumefens/Sorens",
    "sfvClubNumber": "5043",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.al-la.ch/desktopdefault.aspx/tabid-1221/v-736/"
  },
  {
    "name": "FC Gurmels",
    "sfvClubNumber": "5044",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-737/"
  },
  {
    "name": "FC Haute-Gruyère",
    "sfvClubNumber": "5134",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-543786/"
  },
  {
    "name": "FC Kerzers",
    "sfvClubNumber": "5045",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-738/"
  },
  {
    "name": "FC La Brillaz",
    "sfvClubNumber": "5062",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-755/"
  },
  {
    "name": "FC La Combert",
    "sfvClubNumber": "5155",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-1495772/"
  },
  {
    "name": "FC La Sionge",
    "sfvClubNumber": "5136",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-613854/"
  },
  {
    "name": "FC La Tour/Le Pâquier",
    "sfvClubNumber": "5046",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-739/"
  },
  {
    "name": "FC Le Crêt/Porsel/St-Martin",
    "sfvClubNumber": "5047",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-740/"
  },
  {
    "name": "FC Marly",
    "sfvClubNumber": "5051",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-744/"
  },
  {
    "name": "FC Massonnens",
    "sfvClubNumber": "5052",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-745/"
  },
  {
    "name": "FC Matran",
    "sfvClubNumber": "5053",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-746/"
  },
  {
    "name": "FC Montagny",
    "sfvClubNumber": "5055",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-748/"
  },
  {
    "name": "FC Montbrelloz",
    "sfvClubNumber": "5056",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-749/"
  },
  {
    "name": "FC Murten",
    "sfvClubNumber": "5060",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-753/"
  },
  {
    "name": "FC Neyruz",
    "sfvClubNumber": "5061",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-754/"
  },
  {
    "name": "FC Nuvilly",
    "sfvClubNumber": "5109",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-801/"
  },
  {
    "name": "FC Petite-Glâne",
    "sfvClubNumber": "5012",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-705/"
  },
  {
    "name": "FC Piamont",
    "sfvClubNumber": "5140",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-653452/"
  },
  {
    "name": "FC Portalban/Gletterens",
    "sfvClubNumber": "5066",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.el-pl.ch/desktopdefault.aspx/tabid-1212/v-759/"
  },
  {
    "name": "FC Prez/Grandsivaz",
    "sfvClubNumber": "5067",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-760/"
  },
  {
    "name": "FC Rechthalten-St. Ursen",
    "sfvClubNumber": "5135",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-577168/"
  },
  {
    "name": "FC Ressudens",
    "sfvClubNumber": "5161",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-613856/"
  },
  {
    "name": "FC Riaz",
    "sfvClubNumber": "5070",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-763/"
  },
  {
    "name": "FC Richemond",
    "sfvClubNumber": "5037",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-730/"
  },
  {
    "name": "FC Saint-Aubin/Vallon",
    "sfvClubNumber": "5074",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-767/"
  },
  {
    "name": "FC Sarine-Ouest",
    "sfvClubNumber": "5049",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-742/"
  },
  {
    "name": "FC Schmitten",
    "sfvClubNumber": "5089",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-781/"
  },
  {
    "name": "FC Schoenberg",
    "sfvClubNumber": "5126",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-818/"
  },
  {
    "name": "FC Seisa 08",
    "sfvClubNumber": "5141",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-875798/"
  },
  {
    "name": "FC Semsales",
    "sfvClubNumber": "5076",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-769/"
  },
  {
    "name": "FC Sense-Oberland",
    "sfvClubNumber": "5160",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-1760864/"
  },
  {
    "name": "FC Siviriez",
    "sfvClubNumber": "5077",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-770/"
  },
  {
    "name": "FC St-Georges Attalens",
    "sfvClubNumber": "5003",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-696/"
  },
  {
    "name": "FC Tafers-Alterswil",
    "sfvClubNumber": "5158",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-1697852/"
  },
  {
    "name": "FC Ueberstorf",
    "sfvClubNumber": "5097",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-789/"
  },
  {
    "name": "FC Ursy",
    "sfvClubNumber": "5081",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-774/"
  },
  {
    "name": "FC Villarepos",
    "sfvClubNumber": "5120",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-812/"
  },
  {
    "name": "FC Villars-sur-Glâne",
    "sfvClubNumber": "5083",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-776/"
  },
  {
    "name": "FC Villaz/Villarimboud",
    "sfvClubNumber": "5084",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-777/"
  },
  {
    "name": "FC Vuadens",
    "sfvClubNumber": "5095",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-787/"
  },
  {
    "name": "FC Vuisternens/Mézières",
    "sfvClubNumber": "5087",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-779/"
  },
  {
    "name": "FC Vully-Sport",
    "sfvClubNumber": "5078",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-771/"
  },
  {
    "name": "FC Wünnewil-Flamatt",
    "sfvClubNumber": "5142",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-916246/"
  },
  {
    "name": "Haute-Sarine FC",
    "sfvClubNumber": "5153",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-1419416/"
  },
  {
    "name": "SC Düdingen",
    "sfvClubNumber": "5027",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.al-la.ch/desktopdefault.aspx/tabid-1221/v-720/"
  },
  {
    "name": "Team AFF-FFV",
    "sfvClubNumber": "5159",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-1695276/"
  },
  {
    "name": "U.S.C.V.",
    "sfvClubNumber": "5085",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-778/"
  },
  {
    "name": "Uni Futsal Team Bulle",
    "sfvClubNumber": "5144",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-799917/"
  },
  {
    "name": "Union Sportive Rue",
    "sfvClubNumber": "5150",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-1318061/"
  },
  {
    "name": "US Basse-Broye",
    "sfvClubNumber": "5091",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-783/"
  },
  {
    "name": "US Cheyres-Châbles-Font",
    "sfvClubNumber": "5100",
    "sourceRegionalAssociation": "Freiburger Fussballverband",
    "sourceAssociationCode": "FFV",
    "regionalAssociation": "AFF",
    "clubUrl": "https://www.aff-ffv.ch/de/desktopdefault.aspx/tabid-1239/v-792/"
  },
  {
    "name": "AC Arbedo-Castione",
    "sfvClubNumber": "4003",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-529/"
  },
  {
    "name": "AC Arosio",
    "sfvClubNumber": "4113",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-639/"
  },
  {
    "name": "AC Audax Gudo",
    "sfvClubNumber": "4106",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-632/"
  },
  {
    "name": "AC Bellinzona",
    "sfvClubNumber": "4012",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-538/"
  },
  {
    "name": "AC Brissago",
    "sfvClubNumber": "4127",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-653/"
  },
  {
    "name": "AC Canobbio",
    "sfvClubNumber": "4131",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-657/"
  },
  {
    "name": "AC Codeborgo-Artore",
    "sfvClubNumber": "4099",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-625/"
  },
  {
    "name": "AC Lema",
    "sfvClubNumber": "4178",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-1006732/"
  },
  {
    "name": "AC Ravecchia",
    "sfvClubNumber": "4015",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-541/"
  },
  {
    "name": "AC Sementina",
    "sfvClubNumber": "4085",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-611/"
  },
  {
    "name": "AC Taverne",
    "sfvClubNumber": "4091",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://www.el-pl.ch/desktopdefault.aspx/tabid-1212/v-617/"
  },
  {
    "name": "AC Tenero-Contra",
    "sfvClubNumber": "4093",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-619/"
  },
  {
    "name": "AC Vallemaggia",
    "sfvClubNumber": "4061",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-587/"
  },
  {
    "name": "ACB 1904 SA",
    "sfvClubNumber": "4704",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://www.el-pl.ch/desktopdefault.aspx/tabid-1212/v-1550954/"
  },
  {
    "name": "AP Campionese",
    "sfvClubNumber": "4021",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-547/"
  },
  {
    "name": "AS Basso Ceresio",
    "sfvClubNumber": "4188",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-1495751/"
  },
  {
    "name": "AS Breganzona",
    "sfvClubNumber": "4020",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-546/"
  },
  {
    "name": "AS Cademario",
    "sfvClubNumber": "4022",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-548/"
  },
  {
    "name": "AS Carona",
    "sfvClubNumber": "4138",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-664/"
  },
  {
    "name": "AS Castello",
    "sfvClubNumber": "4125",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-651/"
  },
  {
    "name": "AS Coldrerio",
    "sfvClubNumber": "4032",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-558/"
  },
  {
    "name": "AS Comano",
    "sfvClubNumber": "4142",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-668/"
  },
  {
    "name": "AS Gambarogno",
    "sfvClubNumber": "4185",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-1145603/"
  },
  {
    "name": "AS Gnosca",
    "sfvClubNumber": "4045",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-571/"
  },
  {
    "name": "AS Gorduno",
    "sfvClubNumber": "4044",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-570/"
  },
  {
    "name": "AS La Turrita",
    "sfvClubNumber": "4154",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-680/"
  },
  {
    "name": "AS Lusitanos",
    "sfvClubNumber": "4173",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-653515/"
  },
  {
    "name": "AS Maroggia",
    "sfvClubNumber": "4139",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-665/"
  },
  {
    "name": "AS Minusio",
    "sfvClubNumber": "4071",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-597/"
  },
  {
    "name": "AS Monteceneri",
    "sfvClubNumber": "4179",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-1047703/"
  },
  {
    "name": "AS Novazzano",
    "sfvClubNumber": "4135",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-661/"
  },
  {
    "name": "AS Pollegio",
    "sfvClubNumber": "4109",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-635/"
  },
  {
    "name": "AS Riarena",
    "sfvClubNumber": "4040",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-566/"
  },
  {
    "name": "AS Sonvico",
    "sfvClubNumber": "4089",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-615/"
  },
  {
    "name": "AS Tegna",
    "sfvClubNumber": "4092",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-618/"
  },
  {
    "name": "AS Tresa",
    "sfvClubNumber": "4086",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-612/"
  },
  {
    "name": "AS Verzaschesi",
    "sfvClubNumber": "4136",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-662/"
  },
  {
    "name": "AS Villa Luganese",
    "sfvClubNumber": "4147",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-673/"
  },
  {
    "name": "ASM Arzo",
    "sfvClubNumber": "4005",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-531/"
  },
  {
    "name": "Atletico Lugano 1966 Football Club",
    "sfvClubNumber": "4122",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-648/"
  },
  {
    "name": "Blenio Calcio",
    "sfvClubNumber": "4181",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-1085859/"
  },
  {
    "name": "CG Cureglia",
    "sfvClubNumber": "4103",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-629/"
  },
  {
    "name": "CO Boglia Cadro",
    "sfvClubNumber": "4024",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-550/"
  },
  {
    "name": "FC Aquila",
    "sfvClubNumber": "4104",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-630/"
  },
  {
    "name": "FC Aramaici-Suryoye",
    "sfvClubNumber": "4176",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-821043/"
  },
  {
    "name": "FC Bioggio",
    "sfvClubNumber": "4017",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-543/"
  },
  {
    "name": "FC Bodio",
    "sfvClubNumber": "4019",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-545/"
  },
  {
    "name": "FC Brusino",
    "sfvClubNumber": "4116",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-642/"
  },
  {
    "name": "FC Cadenazzo",
    "sfvClubNumber": "4023",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-549/"
  },
  {
    "name": "FC Camorino",
    "sfvClubNumber": "4115",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-641/"
  },
  {
    "name": "FC Ceresio",
    "sfvClubNumber": "4038",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-564/"
  },
  {
    "name": "FC Chiasso",
    "sfvClubNumber": "4030",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://www.al-la.ch/desktopdefault.aspx/tabid-1221/v-556/"
  },
  {
    "name": "FC Claro",
    "sfvClubNumber": "4031",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-557/"
  },
  {
    "name": "FC Collina d'Oro",
    "sfvClubNumber": "4132",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://www.el-pl.ch/desktopdefault.aspx/tabid-1212/v-658/"
  },
  {
    "name": "FC Drina",
    "sfvClubNumber": "4158",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-684/"
  },
  {
    "name": "FC Gambarogno",
    "sfvClubNumber": "4184",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://www.al-la.ch/desktopdefault.aspx/tabid-1221/v-1141241/"
  },
  {
    "name": "FC Gravesano-Bedano",
    "sfvClubNumber": "4161",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-478010/"
  },
  {
    "name": "FC Insubrica",
    "sfvClubNumber": "4166",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-512908/"
  },
  {
    "name": "FC Intragna",
    "sfvClubNumber": "4046",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-572/"
  },
  {
    "name": "FC Ligornetto",
    "sfvClubNumber": "4120",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-646/"
  },
  {
    "name": "FC Locarno",
    "sfvClubNumber": "4049",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://www.el-pl.ch/desktopdefault.aspx/tabid-1212/v-575/"
  },
  {
    "name": "FC Lodrino",
    "sfvClubNumber": "4053",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-579/"
  },
  {
    "name": "FC Lugano",
    "sfvClubNumber": "4172",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-614797/"
  },
  {
    "name": "FC Lugano SA",
    "sfvClubNumber": "4703",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-877701/"
  },
  {
    "name": "FC Makedonija",
    "sfvClubNumber": "4119",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-645/"
  },
  {
    "name": "FC Malcantone",
    "sfvClubNumber": "4187",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://www.al-la.ch/desktopdefault.aspx/tabid-1221/v-1196458/"
  },
  {
    "name": "FC Melide",
    "sfvClubNumber": "4164",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-511906/"
  },
  {
    "name": "FC Mendrisio",
    "sfvClubNumber": "4174",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://www.el-pl.ch/desktopdefault.aspx/tabid-1212/v-778265/"
  },
  {
    "name": "FC Moderna",
    "sfvClubNumber": "4143",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-669/"
  },
  {
    "name": "FC Morbio",
    "sfvClubNumber": "4074",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-600/"
  },
  {
    "name": "FC Origlio-Ponte Capriasca",
    "sfvClubNumber": "4170",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-613852/"
  },
  {
    "name": "FC Paradiso",
    "sfvClubNumber": "4078",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://www.el-pl.ch/desktopdefault.aspx/tabid-1212/v-604/"
  },
  {
    "name": "FC Pedemonte",
    "sfvClubNumber": "4011",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-537/"
  },
  {
    "name": "FC Porza",
    "sfvClubNumber": "4128",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-654/"
  },
  {
    "name": "FC Preonzo",
    "sfvClubNumber": "4081",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-607/"
  },
  {
    "name": "FC Pura",
    "sfvClubNumber": "4108",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-634/"
  },
  {
    "name": "FC Rancate",
    "sfvClubNumber": "4152",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-678/"
  },
  {
    "name": "FC Rapid Bironico",
    "sfvClubNumber": "4018",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-544/"
  },
  {
    "name": "FC Rapid Lugano",
    "sfvClubNumber": "4058",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-584/"
  },
  {
    "name": "FC Riva",
    "sfvClubNumber": "4082",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-608/"
  },
  {
    "name": "FC Riviera",
    "sfvClubNumber": "4034",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-560/"
  },
  {
    "name": "FC Savosa-Massagno",
    "sfvClubNumber": "4065",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-591/"
  },
  {
    "name": "FC Solduno",
    "sfvClubNumber": "4051",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-577/"
  },
  {
    "name": "FC Someo",
    "sfvClubNumber": "4088",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-614/"
  },
  {
    "name": "FC Stabio",
    "sfvClubNumber": "4180",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-1047532/"
  },
  {
    "name": "FC Stella Capriasca",
    "sfvClubNumber": "4095",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-621/"
  },
  {
    "name": "FC Trevano",
    "sfvClubNumber": "4060",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-586/"
  },
  {
    "name": "Federazione Ticinese di Calcio",
    "sfvClubNumber": "4000",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-624317/"
  },
  {
    "name": "Football Club Ascona",
    "sfvClubNumber": "4006",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-532/"
  },
  {
    "name": "Football Femminile Lugano 1976",
    "sfvClubNumber": "4177",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-878289/"
  },
  {
    "name": "GC Biaschesi",
    "sfvClubNumber": "4016",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-542/"
  },
  {
    "name": "GC Carassesi",
    "sfvClubNumber": "4013",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-539/"
  },
  {
    "name": "Gordola Calcio",
    "sfvClubNumber": "4043",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-569/"
  },
  {
    "name": "GS Grono",
    "sfvClubNumber": "4945",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-687/"
  },
  {
    "name": "Leventina Calcio",
    "sfvClubNumber": "4168",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-577167/"
  },
  {
    "name": "Losone Sportiva",
    "sfvClubNumber": "4054",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-580/"
  },
  {
    "name": "Moesano Calcio 1929",
    "sfvClubNumber": "4983",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-690/"
  },
  {
    "name": "SAV Vacallo",
    "sfvClubNumber": "4111",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-637/"
  },
  {
    "name": "SC Balerna",
    "sfvClubNumber": "4009",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-535/"
  },
  {
    "name": "Ticino Futsal Club",
    "sfvClubNumber": "4137",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-663/"
  },
  {
    "name": "US Chironico",
    "sfvClubNumber": "4150",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-676/"
  },
  {
    "name": "US Giubiasco",
    "sfvClubNumber": "4042",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-568/"
  },
  {
    "name": "US Jogaleros Brissago",
    "sfvClubNumber": "4186",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-1161183/"
  },
  {
    "name": "US Monte Carasso",
    "sfvClubNumber": "4072",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-598/"
  },
  {
    "name": "US Pro Daro",
    "sfvClubNumber": "4014",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-540/"
  },
  {
    "name": "US Sant' Antonino",
    "sfvClubNumber": "4084",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-610/"
  },
  {
    "name": "US Semine",
    "sfvClubNumber": "4153",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-679/"
  },
  {
    "name": "US Verscio",
    "sfvClubNumber": "4097",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-623/"
  },
  {
    "name": "Vedeggio Calcio",
    "sfvClubNumber": "4169",
    "sourceRegionalAssociation": "Federazione ticinese di calcio",
    "sourceAssociationCode": "FTC",
    "regionalAssociation": "FTC",
    "clubUrl": "https://ftc.football.ch/desktopdefault.aspx/tabid-1237/v-613850/"
  },
  {
    "name": "A.C.I. Folgore",
    "sfvClubNumber": "10522",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1459/"
  },
  {
    "name": "A.S. Italiana",
    "sfvClubNumber": "10333",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.al-la.ch/desktopdefault.aspx/tabid-1221/v-1365/"
  },
  {
    "name": "AS Ital Fulgor",
    "sfvClubNumber": "10395",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1399/"
  },
  {
    "name": "Association jurassienne de football (AJF)",
    "sfvClubNumber": "10199",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1315366/"
  },
  {
    "name": "Athletik Fussball Club Bern Real Offfensive",
    "sfvClubNumber": "10377",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1823504/"
  },
  {
    "name": "BEO Athletic",
    "sfvClubNumber": "10524",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1823498/"
  },
  {
    "name": "Birse Football Club",
    "sfvClubNumber": "10174",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1698958/"
  },
  {
    "name": "BSC Young Boys",
    "sfvClubNumber": "10329",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1361/"
  },
  {
    "name": "BSC Young Boys AG",
    "sfvClubNumber": "10701",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-777842/"
  },
  {
    "name": "C.F. España",
    "sfvClubNumber": "10336",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1368/"
  },
  {
    "name": "CS Belprahon",
    "sfvClubNumber": "10159",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1275/"
  },
  {
    "name": "CS Lecce",
    "sfvClubNumber": "10246",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1327/"
  },
  {
    "name": "CS Vallon",
    "sfvClubNumber": "10173",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1698481/"
  },
  {
    "name": "FC Aarberg",
    "sfvClubNumber": "10201",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1282/"
  },
  {
    "name": "FC Aarwangen",
    "sfvClubNumber": "10417",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1421/"
  },
  {
    "name": "FC Aemme",
    "sfvClubNumber": "10446",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1495816/"
  },
  {
    "name": "FC Ajoie-Monterri",
    "sfvClubNumber": "10171",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.al-la.ch/desktopdefault.aspx/tabid-1221/v-1455723/"
  },
  {
    "name": "FC Alle",
    "sfvClubNumber": "10101",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1218/"
  },
  {
    "name": "FC Allmendingen",
    "sfvClubNumber": "10508",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1445/"
  },
  {
    "name": "FC Aurore Bienne",
    "sfvClubNumber": "10202",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1283/"
  },
  {
    "name": "FC Azzurri Bienne",
    "sfvClubNumber": "10236",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1317/"
  },
  {
    "name": "FC Bassecourt",
    "sfvClubNumber": "10102",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.el-pl.ch/desktopdefault.aspx/tabid-1212/v-1219/"
  },
  {
    "name": "FC Belp",
    "sfvClubNumber": "10301",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1333/"
  },
  {
    "name": "FC Bern 1894",
    "sfvClubNumber": "10302",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.al-la.ch/desktopdefault.aspx/tabid-1221/v-1334/"
  },
  {
    "name": "FC Besa Biel/Bienne",
    "sfvClubNumber": "10255",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.al-la.ch/desktopdefault.aspx/tabid-1221/v-959452/"
  },
  {
    "name": "FC Bethlehem BE",
    "sfvClubNumber": "10393",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1397/"
  },
  {
    "name": "FC Biel-Bienne 1896",
    "sfvClubNumber": "10204",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.el-pl.ch/desktopdefault.aspx/tabid-1212/v-1285/"
  },
  {
    "name": "FC Biglen",
    "sfvClubNumber": "10515",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1452/"
  },
  {
    "name": "FC Blau-Weiss Oberburg",
    "sfvClubNumber": "10404",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1408/"
  },
  {
    "name": "FC Bolligen",
    "sfvClubNumber": "10346",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1378/"
  },
  {
    "name": "FC Boncourt 05",
    "sfvClubNumber": "10104",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-778263/"
  },
  {
    "name": "FC Bonfol",
    "sfvClubNumber": "10146",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1262/"
  },
  {
    "name": "FC Bosna Biel/Bienne",
    "sfvClubNumber": "10249",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-652567/"
  },
  {
    "name": "FC Bosna-Bern",
    "sfvClubNumber": "10365",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-916236/"
  },
  {
    "name": "FC Bosporus",
    "sfvClubNumber": "10347",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1379/"
  },
  {
    "name": "FC Boécourt",
    "sfvClubNumber": "10157",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1273/"
  },
  {
    "name": "FC Breitenrain",
    "sfvClubNumber": "10330",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.el-pl.ch/desktopdefault.aspx/tabid-1212/v-1362/"
  },
  {
    "name": "FC Bure",
    "sfvClubNumber": "10106",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1222/"
  },
  {
    "name": "FC Bözingen 34",
    "sfvClubNumber": "10205",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1286/"
  },
  {
    "name": "FC Büren a.A.",
    "sfvClubNumber": "10206",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1287/"
  },
  {
    "name": "FC Bützberg",
    "sfvClubNumber": "10407",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1411/"
  },
  {
    "name": "FC Clos du Doubs",
    "sfvClubNumber": "10153",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1269/"
  },
  {
    "name": "FC Coeuve",
    "sfvClubNumber": "10154",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1270/"
  },
  {
    "name": "FC Courchapoix",
    "sfvClubNumber": "10160",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1276/"
  },
  {
    "name": "FC Courfaivre",
    "sfvClubNumber": "10110",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1226/"
  },
  {
    "name": "FC Courrendlin-Courroux",
    "sfvClubNumber": "10172",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1630127/"
  },
  {
    "name": "FC Courtedoux",
    "sfvClubNumber": "10142",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1258/"
  },
  {
    "name": "FC Courtemaîche",
    "sfvClubNumber": "10114",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1230/"
  },
  {
    "name": "FC Courtételle",
    "sfvClubNumber": "10115",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.el-pl.ch/desktopdefault.aspx/tabid-1212/v-1231/"
  },
  {
    "name": "FC Develier",
    "sfvClubNumber": "10118",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1234/"
  },
  {
    "name": "FC Diaspora 2014",
    "sfvClubNumber": "10170",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1146277/"
  },
  {
    "name": "FC Diessbach/Dotzigen",
    "sfvClubNumber": "10256",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1196466/"
  },
  {
    "name": "FC Dürrenast",
    "sfvClubNumber": "10507",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1444/"
  },
  {
    "name": "FC EDO Simme",
    "sfvClubNumber": "10521",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1458/"
  },
  {
    "name": "FC Etoile Biel",
    "sfvClubNumber": "10235",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1316/"
  },
  {
    "name": "FC Evilard",
    "sfvClubNumber": "10210",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1291/"
  },
  {
    "name": "FC Fontenais",
    "sfvClubNumber": "10120",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1236/"
  },
  {
    "name": "FC Fortuna Thun",
    "sfvClubNumber": "10518",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1455/"
  },
  {
    "name": "FC Franches-Montagnes",
    "sfvClubNumber": "10145",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1261/"
  },
  {
    "name": "FC Frutigen",
    "sfvClubNumber": "10504",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1441/"
  },
  {
    "name": "FC Galicia",
    "sfvClubNumber": "10351",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1383/"
  },
  {
    "name": "FC Gerzensee",
    "sfvClubNumber": "10380",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1391/"
  },
  {
    "name": "FC Glovelier",
    "sfvClubNumber": "10122",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1238/"
  },
  {
    "name": "FC Goldstern",
    "sfvClubNumber": "10306",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1338/"
  },
  {
    "name": "FC Grosshöchstetten-Schlosswil",
    "sfvClubNumber": "10434",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-543772/"
  },
  {
    "name": "FC Grünstern",
    "sfvClubNumber": "10211",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1292/"
  },
  {
    "name": "FC Haute-Ajoie",
    "sfvClubNumber": "10164",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.al-la.ch/desktopdefault.aspx/tabid-1221/v-1280/"
  },
  {
    "name": "FC Haute-Sorne",
    "sfvClubNumber": "10163",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1279/"
  },
  {
    "name": "FC Heimberg",
    "sfvClubNumber": "10514",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1451/"
  },
  {
    "name": "FC Herzogenbuchsee",
    "sfvClubNumber": "10406",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1410/"
  },
  {
    "name": "FC Hünibach",
    "sfvClubNumber": "10520",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1457/"
  },
  {
    "name": "FC Iberico-Macedonia Bienne",
    "sfvClubNumber": "10238",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1319/"
  },
  {
    "name": "FC Ins Müntschemier",
    "sfvClubNumber": "10213",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1294/"
  },
  {
    "name": "FC Interlaken",
    "sfvClubNumber": "10503",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1440/"
  },
  {
    "name": "FC Jedinstvo",
    "sfvClubNumber": "10355",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1387/"
  },
  {
    "name": "FC Kirchberg",
    "sfvClubNumber": "10405",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.al-la.ch/desktopdefault.aspx/tabid-1221/v-1409/"
  },
  {
    "name": "FC Konolfingen",
    "sfvClubNumber": "10310",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1342/"
  },
  {
    "name": "FC Köniz",
    "sfvClubNumber": "10309",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.al-la.ch/desktopdefault.aspx/tabid-1221/v-1341/"
  },
  {
    "name": "FC La Courtine",
    "sfvClubNumber": "10121",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1237/"
  },
  {
    "name": "FC La Neuveville-Lamboing",
    "sfvClubNumber": "10254",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-778266/"
  },
  {
    "name": "FC Langenthal",
    "sfvClubNumber": "10408",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.el-pl.ch/desktopdefault.aspx/tabid-1212/v-1412/"
  },
  {
    "name": "FC Langnau",
    "sfvClubNumber": "10401",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1405/"
  },
  {
    "name": "FC Laupen",
    "sfvClubNumber": "10312",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1344/"
  },
  {
    "name": "FC Lengnau",
    "sfvClubNumber": "10214",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1295/"
  },
  {
    "name": "FC Lerchenfeld",
    "sfvClubNumber": "10511",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1448/"
  },
  {
    "name": "FC Lotzwil-Madiswil",
    "sfvClubNumber": "10411",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1415/"
  },
  {
    "name": "FC Lugnez-Damphreux",
    "sfvClubNumber": "10125",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1241/"
  },
  {
    "name": "FC Länggasse",
    "sfvClubNumber": "10311",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1343/"
  },
  {
    "name": "FC Madretsch",
    "sfvClubNumber": "10217",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1298/"
  },
  {
    "name": "FC Makedonija",
    "sfvClubNumber": "10358",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1390/"
  },
  {
    "name": "FC Mett",
    "sfvClubNumber": "10218",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1299/"
  },
  {
    "name": "FC Moutier",
    "sfvClubNumber": "10127",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1243/"
  },
  {
    "name": "FC Movelier",
    "sfvClubNumber": "10128",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1244/"
  },
  {
    "name": "FC Muri-Gümligen",
    "sfvClubNumber": "10316",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.el-pl.ch/desktopdefault.aspx/tabid-1212/v-1348/"
  },
  {
    "name": "FC Münsingen",
    "sfvClubNumber": "10315",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.el-pl.ch/desktopdefault.aspx/tabid-1212/v-1347/"
  },
  {
    "name": "FC Nidau",
    "sfvClubNumber": "10220",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1301/"
  },
  {
    "name": "FC Oberdiessbach",
    "sfvClubNumber": "10516",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1453/"
  },
  {
    "name": "FC Obersimmental",
    "sfvClubNumber": "10523",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1460/"
  },
  {
    "name": "FC Olympic Fahy",
    "sfvClubNumber": "10119",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1235/"
  },
  {
    "name": "FC Orpund",
    "sfvClubNumber": "10234",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1315/"
  },
  {
    "name": "FC Orpund Safnern",
    "sfvClubNumber": "10259",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1823768/"
  },
  {
    "name": "FC Orvin",
    "sfvClubNumber": "10221",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1302/"
  },
  {
    "name": "FC Ostermundigen",
    "sfvClubNumber": "10317",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1349/"
  },
  {
    "name": "FC Perrefitte",
    "sfvClubNumber": "10130",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1246/"
  },
  {
    "name": "FC Pieterlen",
    "sfvClubNumber": "10222",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1303/"
  },
  {
    "name": "FC Plagne",
    "sfvClubNumber": "10242",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1323/"
  },
  {
    "name": "FC Pleigne",
    "sfvClubNumber": "10155",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1271/"
  },
  {
    "name": "FC Porrentruy",
    "sfvClubNumber": "10131",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1247/"
  },
  {
    "name": "FC Prishtina Bern",
    "sfvClubNumber": "10354",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.el-pl.ch/desktopdefault.aspx/tabid-1212/v-1386/"
  },
  {
    "name": "FC Rebeuvelier",
    "sfvClubNumber": "10132",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1248/"
  },
  {
    "name": "FC Reichenbach",
    "sfvClubNumber": "10517",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1454/"
  },
  {
    "name": "FC Roggwil",
    "sfvClubNumber": "10410",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1414/"
  },
  {
    "name": "FC Rot-Schwarz",
    "sfvClubNumber": "10510",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1447/"
  },
  {
    "name": "FC Rothorn",
    "sfvClubNumber": "10501",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1438/"
  },
  {
    "name": "FC Rubigen",
    "sfvClubNumber": "10319",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1351/"
  },
  {
    "name": "FC Rüschegg",
    "sfvClubNumber": "10396",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1400/"
  },
  {
    "name": "FC Sarina",
    "sfvClubNumber": "10506",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1443/"
  },
  {
    "name": "FC Schnottwil-Limpachtal",
    "sfvClubNumber": "10257",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1363898/"
  },
  {
    "name": "FC Schwarzenburg",
    "sfvClubNumber": "10322",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1354/"
  },
  {
    "name": "FC Schönbühl",
    "sfvClubNumber": "10320",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1352/"
  },
  {
    "name": "FC Schüpfen",
    "sfvClubNumber": "10321",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1353/"
  },
  {
    "name": "FC Soyhières",
    "sfvClubNumber": "10136",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1252/"
  },
  {
    "name": "FC Spiez",
    "sfvClubNumber": "10505",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1442/"
  },
  {
    "name": "FC Steckholz",
    "sfvClubNumber": "10414",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1418/"
  },
  {
    "name": "FC Steffisburg",
    "sfvClubNumber": "10513",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1450/"
  },
  {
    "name": "FC Stella Azzurra",
    "sfvClubNumber": "10345",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1377/"
  },
  {
    "name": "FC Sternenberg",
    "sfvClubNumber": "10397",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1401/"
  },
  {
    "name": "FC Stettlen 08",
    "sfvClubNumber": "10364",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-916231/"
  },
  {
    "name": "FC Tavannes/Tramelan",
    "sfvClubNumber": "10165",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-543771/"
  },
  {
    "name": "FC Thun",
    "sfvClubNumber": "10509",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1446/"
  },
  {
    "name": "FC Thun AG",
    "sfvClubNumber": "10700",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-777836/"
  },
  {
    "name": "FC Ticino Bern",
    "sfvClubNumber": "10325",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1357/"
  },
  {
    "name": "FC Trubschachen",
    "sfvClubNumber": "10400",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1404/"
  },
  {
    "name": "FC Täuffelen",
    "sfvClubNumber": "10229",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1310/"
  },
  {
    "name": "FC Union-Sportive Montfaucon",
    "sfvClubNumber": "10167",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-577182/"
  },
  {
    "name": "FC United Hermrigen-Jens",
    "sfvClubNumber": "10258",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1419453/"
  },
  {
    "name": "FC Utzenstorf",
    "sfvClubNumber": "10436",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1877/"
  },
  {
    "name": "FC Val Terbi",
    "sfvClubNumber": "10168",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-822591/"
  },
  {
    "name": "FC Vendlincourt",
    "sfvClubNumber": "10158",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1274/"
  },
  {
    "name": "FC Vicques",
    "sfvClubNumber": "10139",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1255/"
  },
  {
    "name": "FC Wabern",
    "sfvClubNumber": "10382",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1393/"
  },
  {
    "name": "FC Walperswil",
    "sfvClubNumber": "10243",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1324/"
  },
  {
    "name": "FC Wattenwil",
    "sfvClubNumber": "10512",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1449/"
  },
  {
    "name": "FC Weissenstein Bern",
    "sfvClubNumber": "10323",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1355/"
  },
  {
    "name": "FC Wyler Bern",
    "sfvClubNumber": "10308",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1340/"
  },
  {
    "name": "FC Zollikofen",
    "sfvClubNumber": "10331",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1363/"
  },
  {
    "name": "Femina Kickers Worb",
    "sfvClubNumber": "10361",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-778223/"
  },
  {
    "name": "FFC Bern West",
    "sfvClubNumber": "10378",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1823533/"
  },
  {
    "name": "FK Drina",
    "sfvClubNumber": "10352",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1384/"
  },
  {
    "name": "Fussballverband Bern/Jura",
    "sfvClubNumber": "10000",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-608693/"
  },
  {
    "name": "Futsal Minerva",
    "sfvClubNumber": "10366",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-980908/"
  },
  {
    "name": "HNK Zagreb",
    "sfvClubNumber": "10248",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1329/"
  },
  {
    "name": "KF Shqiponja",
    "sfvClubNumber": "10442",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-963964/"
  },
  {
    "name": "Koppiger SV",
    "sfvClubNumber": "10423",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1427/"
  },
  {
    "name": "Mittelländischer Fussballverband (MFV)",
    "sfvClubNumber": "10198",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1789348/"
  },
  {
    "name": "Mobulu Futsal Uni Bern",
    "sfvClubNumber": "10367",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-799928/"
  },
  {
    "name": "NK Tomislavgrad Bern",
    "sfvClubNumber": "10392",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-693845/"
  },
  {
    "name": "Ostbärn FC",
    "sfvClubNumber": "10368",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1140690/"
  },
  {
    "name": "Portugal Futebol Clube",
    "sfvClubNumber": "10384",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-545877/"
  },
  {
    "name": "SC Aegerten Brügg",
    "sfvClubNumber": "10203",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1284/"
  },
  {
    "name": "SC Burgdorf 1898",
    "sfvClubNumber": "10403",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1407/"
  },
  {
    "name": "SC Bümpliz 78",
    "sfvClubNumber": "10303",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1335/"
  },
  {
    "name": "SC Ersigen",
    "sfvClubNumber": "10416",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1420/"
  },
  {
    "name": "SC Grafenried",
    "sfvClubNumber": "10307",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1339/"
  },
  {
    "name": "SC Holligen 94",
    "sfvClubNumber": "10318",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1350/"
  },
  {
    "name": "SC Huttwil",
    "sfvClubNumber": "10413",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1417/"
  },
  {
    "name": "SC Ittigen",
    "sfvClubNumber": "10335",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1367/"
  },
  {
    "name": "SC Jegenstorf",
    "sfvClubNumber": "10343",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1375/"
  },
  {
    "name": "SC Münchenbuchsee",
    "sfvClubNumber": "10314",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1346/"
  },
  {
    "name": "SC Radelfingen",
    "sfvClubNumber": "10225",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1306/"
  },
  {
    "name": "SC Rüti b. Büren",
    "sfvClubNumber": "10228",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1309/"
  },
  {
    "name": "SC Thörishaus",
    "sfvClubNumber": "10381",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1392/"
  },
  {
    "name": "SC Wileroltigen",
    "sfvClubNumber": "10237",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1318/"
  },
  {
    "name": "SC Wohlensee",
    "sfvClubNumber": "10390",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1395/"
  },
  {
    "name": "SC Worb",
    "sfvClubNumber": "10328",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1360/"
  },
  {
    "name": "SCI Esperia 1927",
    "sfvClubNumber": "10362",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-822595/"
  },
  {
    "name": "Seeländischer Fussballverband (SEFV)",
    "sfvClubNumber": "10299",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1315372/"
  },
  {
    "name": "Spielvereinigung Viktoria Bern",
    "sfvClubNumber": "10379",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1823499/"
  },
  {
    "name": "SR Delémont",
    "sfvClubNumber": "10117",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.el-pl.ch/desktopdefault.aspx/tabid-1212/v-1233/"
  },
  {
    "name": "SV Kaufdorf",
    "sfvClubNumber": "10344",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1376/"
  },
  {
    "name": "SV Lyss",
    "sfvClubNumber": "10215",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1296/"
  },
  {
    "name": "SV Meiringen",
    "sfvClubNumber": "10502",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1439/"
  },
  {
    "name": "SV Port",
    "sfvClubNumber": "10224",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1305/"
  },
  {
    "name": "SV Safnern",
    "sfvClubNumber": "10232",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1313/"
  },
  {
    "name": "SV Slavonija Bern",
    "sfvClubNumber": "10339",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1371/"
  },
  {
    "name": "SV Sumiswald",
    "sfvClubNumber": "10419",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1423/"
  },
  {
    "name": "Team Oberaargau Emmental TOBE",
    "sfvClubNumber": "10499",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1004090/"
  },
  {
    "name": "US Boncourt",
    "sfvClubNumber": "10105",
    "sourceRegionalAssociation": "Fussballverband Bern/Jura",
    "sourceAssociationCode": "FVBJ",
    "regionalAssociation": "FVBJ",
    "clubUrl": "https://www.fvbj-afbj.ch/desktopdefault.aspx/tabid-5187/v-1221/"
  },
  {
    "name": "AC Milan-Club",
    "sfvClubNumber": "3157",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-457/"
  },
  {
    "name": "AC Rossoneri",
    "sfvClubNumber": "3562",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-508/"
  },
  {
    "name": "AC Virtus Liestal",
    "sfvClubNumber": "3548",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-1885/"
  },
  {
    "name": "AS Timau Basel",
    "sfvClubNumber": "3214",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-477/"
  },
  {
    "name": "ASC Sparta-Helvetik",
    "sfvClubNumber": "3116",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-416/"
  },
  {
    "name": "Atletico Basel",
    "sfvClubNumber": "3222",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-1823519/"
  },
  {
    "name": "Basel City CF",
    "sfvClubNumber": "3569",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-1232269/"
  },
  {
    "name": "Basel Internationaler FC",
    "sfvClubNumber": "3176",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-1317255/"
  },
  {
    "name": "BCO Alemannia Basel",
    "sfvClubNumber": "3212",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-577166/"
  },
  {
    "name": "Boca Bretzwil",
    "sfvClubNumber": "3571",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-1674707/"
  },
  {
    "name": "BSC Old Boys",
    "sfvClubNumber": "3122",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.al-la.ch/desktopdefault.aspx/tabid-1221/v-422/"
  },
  {
    "name": "CD Español Basel",
    "sfvClubNumber": "3141",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-441/"
  },
  {
    "name": "FC Aesch",
    "sfvClubNumber": "3501",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-482/"
  },
  {
    "name": "FC Allschwil",
    "sfvClubNumber": "3502",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.al-la.ch/desktopdefault.aspx/tabid-1221/v-483/"
  },
  {
    "name": "FC Amicitia Riehen",
    "sfvClubNumber": "3216",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-478/"
  },
  {
    "name": "FC Arisdorf",
    "sfvClubNumber": "3500",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-481/"
  },
  {
    "name": "FC Arlesheim",
    "sfvClubNumber": "3503",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-484/"
  },
  {
    "name": "FC Bachletten 2020",
    "sfvClubNumber": "3180",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-1550948/"
  },
  {
    "name": "FC Basel 1893",
    "sfvClubNumber": "3108",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-408/"
  },
  {
    "name": "FC Basel 1893 AG",
    "sfvClubNumber": "3700",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-777819/"
  },
  {
    "name": "FC Basler V.Betriebe",
    "sfvClubNumber": "3202",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-468/"
  },
  {
    "name": "FC Biel-Benken",
    "sfvClubNumber": "3537",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-489/"
  },
  {
    "name": "FC Birlik",
    "sfvClubNumber": "3162",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-462/"
  },
  {
    "name": "FC Birsfelden",
    "sfvClubNumber": "3536",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-488/"
  },
  {
    "name": "FC Black Stars",
    "sfvClubNumber": "3109",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.el-pl.ch/desktopdefault.aspx/tabid-1212/v-409/"
  },
  {
    "name": "FC Blue Birds",
    "sfvClubNumber": "3572",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-1739144/"
  },
  {
    "name": "FC Bosna Basel",
    "sfvClubNumber": "3568",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-1141323/"
  },
  {
    "name": "FC Breitenbach",
    "sfvClubNumber": "3937",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-523/"
  },
  {
    "name": "FC Bubendorf",
    "sfvClubNumber": "3538",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-490/"
  },
  {
    "name": "FC Caipiranha Reinach",
    "sfvClubNumber": "3573",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-1759725/"
  },
  {
    "name": "FC Concordia Basel",
    "sfvClubNumber": "3112",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.el-pl.ch/desktopdefault.aspx/tabid-1212/v-412/"
  },
  {
    "name": "FC Dardania",
    "sfvClubNumber": "3159",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-459/"
  },
  {
    "name": "FC Diegten-Eptingen",
    "sfvClubNumber": "3541",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-493/"
  },
  {
    "name": "FC Eiken",
    "sfvClubNumber": "3745",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-511/"
  },
  {
    "name": "FC Ettingen",
    "sfvClubNumber": "3540",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-492/"
  },
  {
    "name": "FC Ferad",
    "sfvClubNumber": "3539",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-491/"
  },
  {
    "name": "FC Frenkendorf",
    "sfvClubNumber": "3542",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-494/"
  },
  {
    "name": "FC Gelterkinden",
    "sfvClubNumber": "3543",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-495/"
  },
  {
    "name": "FC JTV Basel",
    "sfvClubNumber": "3103",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-403/"
  },
  {
    "name": "FC Kaiseraugst",
    "sfvClubNumber": "3545",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-778253/"
  },
  {
    "name": "FC Kickers Basel",
    "sfvClubNumber": "3179",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-1365318/"
  },
  {
    "name": "FC Kleinlützel",
    "sfvClubNumber": "3944",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-526/"
  },
  {
    "name": "FC Laufen",
    "sfvClubNumber": "3845",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-519/"
  },
  {
    "name": "FC Laufenburg-Kaisten",
    "sfvClubNumber": "3748",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-691586/"
  },
  {
    "name": "FC Lausen 72",
    "sfvClubNumber": "3563",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-509/"
  },
  {
    "name": "FC Lehenmatt BS",
    "sfvClubNumber": "3153",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-453/"
  },
  {
    "name": "FC Liestal",
    "sfvClubNumber": "3549",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.al-la.ch/desktopdefault.aspx/tabid-1221/v-496/"
  },
  {
    "name": "FC Magden 2016",
    "sfvClubNumber": "3177",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-1315261/"
  },
  {
    "name": "FC Möhlin-Riburg/ACLI",
    "sfvClubNumber": "3749",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-821516/"
  },
  {
    "name": "FC Münchenstein",
    "sfvClubNumber": "3551",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-497/"
  },
  {
    "name": "FC Nord West",
    "sfvClubNumber": "3570",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-1363799/"
  },
  {
    "name": "FC Nordstern Basel",
    "sfvClubNumber": "3121",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-421/"
  },
  {
    "name": "FC Oberdorf",
    "sfvClubNumber": "3553",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-499/"
  },
  {
    "name": "FC Oberwil",
    "sfvClubNumber": "3554",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-500/"
  },
  {
    "name": "FC Polizei Basel",
    "sfvClubNumber": "3123",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-423/"
  },
  {
    "name": "FC Post Basel",
    "sfvClubNumber": "3124",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-424/"
  },
  {
    "name": "FC Pratteln",
    "sfvClubNumber": "3555",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-501/"
  },
  {
    "name": "FC Reinach",
    "sfvClubNumber": "3556",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-502/"
  },
  {
    "name": "FC Rheinfelden 1909",
    "sfvClubNumber": "3757",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-514/"
  },
  {
    "name": "FC Riederwald",
    "sfvClubNumber": "3847",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-520/"
  },
  {
    "name": "FC Riehen",
    "sfvClubNumber": "3158",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-458/"
  },
  {
    "name": "FC Röschenz",
    "sfvClubNumber": "3859",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-521/"
  },
  {
    "name": "FC Schwarz-Weiss",
    "sfvClubNumber": "3129",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-429/"
  },
  {
    "name": "FC Selection",
    "sfvClubNumber": "3574",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-1767840/"
  },
  {
    "name": "FC Sportfreunde",
    "sfvClubNumber": "3128",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-428/"
  },
  {
    "name": "FC Srbija 1968",
    "sfvClubNumber": "3166",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-466/"
  },
  {
    "name": "FC Stein",
    "sfvClubNumber": "3763",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-517/"
  },
  {
    "name": "FC Telegraph BS",
    "sfvClubNumber": "3131",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-431/"
  },
  {
    "name": "FC Therwil",
    "sfvClubNumber": "3561",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-507/"
  },
  {
    "name": "FC Türkgücü Basel",
    "sfvClubNumber": "3145",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-445/"
  },
  {
    "name": "FC Wallbach",
    "sfvClubNumber": "3762",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-516/"
  },
  {
    "name": "FC Zeiningen",
    "sfvClubNumber": "3155",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-455/"
  },
  {
    "name": "FC Zwingen",
    "sfvClubNumber": "3863",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-522/"
  },
  {
    "name": "FF Brüglingen Basel",
    "sfvClubNumber": "3174",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-1006949/"
  },
  {
    "name": "Frauenfussballverein Basel",
    "sfvClubNumber": "3120",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-420/"
  },
  {
    "name": "Fussballverband Nordwestschweiz",
    "sfvClubNumber": "3000",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-603840/"
  },
  {
    "name": "GALAXY 1998",
    "sfvClubNumber": "3534",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-1759727/"
  },
  {
    "name": "HNK Croatia Basel",
    "sfvClubNumber": "3181",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-1698979/"
  },
  {
    "name": "Olympique Basel",
    "sfvClubNumber": "3101",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-876752/"
  },
  {
    "name": "Salines Futsal",
    "sfvClubNumber": "3102",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-840580/"
  },
  {
    "name": "SC Basel Nord",
    "sfvClubNumber": "3219",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-480/"
  },
  {
    "name": "SC Bebbi United Basel",
    "sfvClubNumber": "3223",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-1827266/"
  },
  {
    "name": "SC Binningen",
    "sfvClubNumber": "3535",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.al-la.ch/desktopdefault.aspx/tabid-1221/v-487/"
  },
  {
    "name": "SC Dornach",
    "sfvClubNumber": "3939",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.al-la.ch/desktopdefault.aspx/tabid-1221/v-524/"
  },
  {
    "name": "SC Münchenstein",
    "sfvClubNumber": "3208",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-473/"
  },
  {
    "name": "SC Novartis St.Johann",
    "sfvClubNumber": "3151",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-451/"
  },
  {
    "name": "SC Soleita Hofstetten",
    "sfvClubNumber": "3941",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-525/"
  },
  {
    "name": "SC Steinen Basel",
    "sfvClubNumber": "3163",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-463/"
  },
  {
    "name": "Sportclub Rodersdorf",
    "sfvClubNumber": "3547",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-1147805/"
  },
  {
    "name": "SV Augst",
    "sfvClubNumber": "3504",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-485/"
  },
  {
    "name": "SV Muttenz",
    "sfvClubNumber": "3552",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.el-pl.ch/desktopdefault.aspx/tabid-1212/v-498/"
  },
  {
    "name": "SV Sissach",
    "sfvClubNumber": "3560",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-506/"
  },
  {
    "name": "SV Transmontanos Basel",
    "sfvClubNumber": "3550",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-691578/"
  },
  {
    "name": "US Bottecchia BS",
    "sfvClubNumber": "3110",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-410/"
  },
  {
    "name": "US Olympia 1963",
    "sfvClubNumber": "3172",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-875582/"
  },
  {
    "name": "Vereinigte Sportfreunde",
    "sfvClubNumber": "3134",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.fvnws.ch/desktopdefault.aspx/tabid-1232/v-434/"
  },
  {
    "name": "VfR Kleinhüningen",
    "sfvClubNumber": "3119",
    "sourceRegionalAssociation": "Fussballverband Nordwestschweiz",
    "sourceAssociationCode": "FVNWS",
    "regionalAssociation": "FVNWS",
    "clubUrl": "https://www.al-la.ch/desktopdefault.aspx/tabid-1221/v-419/"
  },
  {
    "name": "AC Palermo",
    "sfvClubNumber": "11514",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1883/"
  },
  {
    "name": "Amedspor Zürich",
    "sfvClubNumber": "11546",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-653433/"
  },
  {
    "name": "APEP Limianos",
    "sfvClubNumber": "11767",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1095630/"
  },
  {
    "name": "Arca Futsal Zürich",
    "sfvClubNumber": "11455",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1759695/"
  },
  {
    "name": "Barcelona Academy Zurich",
    "sfvClubNumber": "11704",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1630118/"
  },
  {
    "name": "BC Albisrieden",
    "sfvClubNumber": "11542",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-577174/"
  },
  {
    "name": "Benfica Clube de Zurique",
    "sfvClubNumber": "11536",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-478849/"
  },
  {
    "name": "Betriebsgesellschaft FCZ AG",
    "sfvClubNumber": "11702",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-777845/"
  },
  {
    "name": "CCD Lautaro-Chile",
    "sfvClubNumber": "11525",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1625/"
  },
  {
    "name": "Centro Lusitano Zurich",
    "sfvClubNumber": "11523",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1623/"
  },
  {
    "name": "Cholfirst United",
    "sfvClubNumber": "11122",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1554085/"
  },
  {
    "name": "Club Reggina Svizzera",
    "sfvClubNumber": "11272",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1759687/"
  },
  {
    "name": "FC Adliswil",
    "sfvClubNumber": "11001",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1461/"
  },
  {
    "name": "FC Affoltern a/A",
    "sfvClubNumber": "11002",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1462/"
  },
  {
    "name": "FC Albania",
    "sfvClubNumber": "11545",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-613871/"
  },
  {
    "name": "FC Altstetten",
    "sfvClubNumber": "11469",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1570/"
  },
  {
    "name": "FC Augwil",
    "sfvClubNumber": "11255",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1695613/"
  },
  {
    "name": "FC Bassersdorf",
    "sfvClubNumber": "11070",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1528/"
  },
  {
    "name": "FC Bauma",
    "sfvClubNumber": "11003",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1463/"
  },
  {
    "name": "FC Beringen",
    "sfvClubNumber": "11101",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1537/"
  },
  {
    "name": "FC Birmensdorf",
    "sfvClubNumber": "11004",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1464/"
  },
  {
    "name": "FC Blau-Weiss Erlenbach",
    "sfvClubNumber": "11710",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1174437/"
  },
  {
    "name": "FC Blue Stars Zürich",
    "sfvClubNumber": "11472",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1573/"
  },
  {
    "name": "FC Blue Stars Zürich Frauen 1968",
    "sfvClubNumber": "11562",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1455594/"
  },
  {
    "name": "FC Boca Zürich",
    "sfvClubNumber": "11458",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1759722/"
  },
  {
    "name": "FC Bosna Zürich",
    "sfvClubNumber": "11541",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-543802/"
  },
  {
    "name": "FC Brasil Suisse",
    "sfvClubNumber": "11537",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-478852/"
  },
  {
    "name": "FC Brüttisellen-Dietlikon",
    "sfvClubNumber": "11005",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1465/"
  },
  {
    "name": "FC Buchs-Dällikon",
    "sfvClubNumber": "11473",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1574/"
  },
  {
    "name": "FC Buttikon",
    "sfvClubNumber": "11707",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1634/"
  },
  {
    "name": "FC Bäretswil",
    "sfvClubNumber": "11067",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1525/"
  },
  {
    "name": "FC Bülach",
    "sfvClubNumber": "11006",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1466/"
  },
  {
    "name": "FC Büsingen",
    "sfvClubNumber": "11902",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1644/"
  },
  {
    "name": "FC Dardanët Schaffhausen",
    "sfvClubNumber": "11123",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1695123/"
  },
  {
    "name": "FC Dielsdorf",
    "sfvClubNumber": "11008",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1467/"
  },
  {
    "name": "FC Diessenhofen",
    "sfvClubNumber": "11809",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1643/"
  },
  {
    "name": "FC Dietikon",
    "sfvClubNumber": "11010",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.el-pl.ch/desktopdefault.aspx/tabid-1212/v-1469/"
  },
  {
    "name": "FC Dübendorf",
    "sfvClubNumber": "11011",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1470/"
  },
  {
    "name": "FC Effretikon",
    "sfvClubNumber": "11502",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1603/"
  },
  {
    "name": "FC Egg",
    "sfvClubNumber": "11012",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1471/"
  },
  {
    "name": "FC Einsiedeln",
    "sfvClubNumber": "11712",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1635/"
  },
  {
    "name": "FC Elgg",
    "sfvClubNumber": "11013",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1472/"
  },
  {
    "name": "FC Ellikon Marthalen",
    "sfvClubNumber": "11014",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1473/"
  },
  {
    "name": "FC Embrach",
    "sfvClubNumber": "11266",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1560/"
  },
  {
    "name": "FC Engstringen",
    "sfvClubNumber": "11015",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1474/"
  },
  {
    "name": "FC Esperanza Zürich",
    "sfvClubNumber": "11561",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1455589/"
  },
  {
    "name": "FC Fehraltorf",
    "sfvClubNumber": "11018",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1477/"
  },
  {
    "name": "FC Feusisberg-Schindellegi",
    "sfvClubNumber": "11749",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1640/"
  },
  {
    "name": "FC Freienbach",
    "sfvClubNumber": "11766",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.el-pl.ch/desktopdefault.aspx/tabid-1212/v-1642/"
  },
  {
    "name": "FC Fällanden",
    "sfvClubNumber": "11017",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1476/"
  },
  {
    "name": "FC Galatasaray",
    "sfvClubNumber": "11518",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1618/"
  },
  {
    "name": "FC Glattal Dübendorf",
    "sfvClubNumber": "11086",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1047698/"
  },
  {
    "name": "FC Glattbrugg",
    "sfvClubNumber": "11021",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1480/"
  },
  {
    "name": "FC Glattfelden",
    "sfvClubNumber": "11022",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1481/"
  },
  {
    "name": "FC Golden Stars",
    "sfvClubNumber": "11531",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1631/"
  },
  {
    "name": "FC Gossau",
    "sfvClubNumber": "11076",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1533/"
  },
  {
    "name": "FC Greifensee",
    "sfvClubNumber": "11056",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1515/"
  },
  {
    "name": "FC Hakoah ZH",
    "sfvClubNumber": "11477",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1578/"
  },
  {
    "name": "FC Hard Zürich",
    "sfvClubNumber": "11506",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1607/"
  },
  {
    "name": "FC Hausen a/A",
    "sfvClubNumber": "11080",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-576949/"
  },
  {
    "name": "FC Hellas",
    "sfvClubNumber": "11526",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1626/"
  },
  {
    "name": "FC Herrliberg",
    "sfvClubNumber": "11057",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1516/"
  },
  {
    "name": "FC Hinwil",
    "sfvClubNumber": "11023",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1482/"
  },
  {
    "name": "FC Horgen",
    "sfvClubNumber": "11024",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1483/"
  },
  {
    "name": "FC Industrie Turicum",
    "sfvClubNumber": "11552",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-822596/"
  },
  {
    "name": "FC Italia Zurigo",
    "sfvClubNumber": "11493",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1594/"
  },
  {
    "name": "FC KB",
    "sfvClubNumber": "11557",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-910381/"
  },
  {
    "name": "FC Kempttal",
    "sfvClubNumber": "11026",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1485/"
  },
  {
    "name": "FC Kilchberg-Rüschlikon",
    "sfvClubNumber": "11027",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1486/"
  },
  {
    "name": "FC Kloten",
    "sfvClubNumber": "11028",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1487/"
  },
  {
    "name": "FC Knonau-Mettmenstetten",
    "sfvClubNumber": "11083",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-955371/"
  },
  {
    "name": "FC Kollbrunn-Rikon",
    "sfvClubNumber": "11029",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1488/"
  },
  {
    "name": "FC Kosova",
    "sfvClubNumber": "11046",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.el-pl.ch/desktopdefault.aspx/tabid-1212/v-1505/"
  },
  {
    "name": "FC Küsnacht",
    "sfvClubNumber": "11030",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1489/"
  },
  {
    "name": "FC Lachen/Altendorf",
    "sfvClubNumber": "11731",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.al-la.ch/desktopdefault.aspx/tabid-1221/v-1636/"
  },
  {
    "name": "FC Langnau a/A",
    "sfvClubNumber": "11032",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1491/"
  },
  {
    "name": "FC Lionem Zürich",
    "sfvClubNumber": "11551",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-822598/"
  },
  {
    "name": "FC Lohn",
    "sfvClubNumber": "11112",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1547/"
  },
  {
    "name": "FC Maur",
    "sfvClubNumber": "11065",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-503844/"
  },
  {
    "name": "FC Meilen",
    "sfvClubNumber": "11034",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1493/"
  },
  {
    "name": "FC Männedorf",
    "sfvClubNumber": "11033",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1492/"
  },
  {
    "name": "FC Mönchaltorf",
    "sfvClubNumber": "11035",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1494/"
  },
  {
    "name": "FC Neftenbach",
    "sfvClubNumber": "11062",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1521/"
  },
  {
    "name": "FC Neumünster",
    "sfvClubNumber": "11481",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1582/"
  },
  {
    "name": "FC Neunkirch",
    "sfvClubNumber": "11109",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1544/"
  },
  {
    "name": "FC Newborn",
    "sfvClubNumber": "11117",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-906085/"
  },
  {
    "name": "FC Niederweningen",
    "sfvClubNumber": "11068",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1526/"
  },
  {
    "name": "FC Oberglatt",
    "sfvClubNumber": "11036",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1495/"
  },
  {
    "name": "FC Oberland United",
    "sfvClubNumber": "11777",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1823486/"
  },
  {
    "name": "FC Oberrieden",
    "sfvClubNumber": "11078",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1535/"
  },
  {
    "name": "FC Oberwinterthur",
    "sfvClubNumber": "11257",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1551/"
  },
  {
    "name": "FC Oerlikon/Polizei ZH",
    "sfvClubNumber": "11544",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-613858/"
  },
  {
    "name": "FC Oetwil am See",
    "sfvClubNumber": "11072",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1529/"
  },
  {
    "name": "FC Oetwil-Geroldswil",
    "sfvClubNumber": "11079",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.al-la.ch/desktopdefault.aspx/tabid-1221/v-1536/"
  },
  {
    "name": "FC Pfäffikon",
    "sfvClubNumber": "11037",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1496/"
  },
  {
    "name": "FC Phönix Seen",
    "sfvClubNumber": "11258",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1552/"
  },
  {
    "name": "FC Rafzerfeld",
    "sfvClubNumber": "11100",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-613857/"
  },
  {
    "name": "FC Ramsen",
    "sfvClubNumber": "11038",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1497/"
  },
  {
    "name": "FC Red Star Zürich",
    "sfvClubNumber": "11486",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.al-la.ch/desktopdefault.aspx/tabid-1221/v-1587/"
  },
  {
    "name": "FC Regensdorf",
    "sfvClubNumber": "11040",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1499/"
  },
  {
    "name": "FC Republika Srpska",
    "sfvClubNumber": "11539",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-514432/"
  },
  {
    "name": "FC Richterswil",
    "sfvClubNumber": "11041",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1500/"
  },
  {
    "name": "FC Rot Weiss Winikon",
    "sfvClubNumber": "11085",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1006685/"
  },
  {
    "name": "FC Russikon",
    "sfvClubNumber": "11074",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1531/"
  },
  {
    "name": "FC Rämibühl Zürich",
    "sfvClubNumber": "11553",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-819878/"
  },
  {
    "name": "FC Räterschen",
    "sfvClubNumber": "11039",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1498/"
  },
  {
    "name": "FC Rüti",
    "sfvClubNumber": "11044",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1503/"
  },
  {
    "name": "FC Schaffhausen",
    "sfvClubNumber": "11105",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1540/"
  },
  {
    "name": "FC Schaffhausen AG",
    "sfvClubNumber": "11701",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.el-pl.ch/desktopdefault.aspx/tabid-1212/v-777832/"
  },
  {
    "name": "FC Schleitheim",
    "sfvClubNumber": "11111",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1546/"
  },
  {
    "name": "FC Schlieren",
    "sfvClubNumber": "11045",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1504/"
  },
  {
    "name": "FC Schwamendingen",
    "sfvClubNumber": "11487",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1588/"
  },
  {
    "name": "FC Schwerzenbach",
    "sfvClubNumber": "11077",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1534/"
  },
  {
    "name": "FC Seefeld ZH",
    "sfvClubNumber": "11489",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.al-la.ch/desktopdefault.aspx/tabid-1221/v-1590/"
  },
  {
    "name": "FC Seuzach",
    "sfvClubNumber": "11268",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.al-la.ch/desktopdefault.aspx/tabid-1221/v-1562/"
  },
  {
    "name": "FC Srbija ZH",
    "sfvClubNumber": "11516",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1616/"
  },
  {
    "name": "FC Stammheim",
    "sfvClubNumber": "11269",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1563/"
  },
  {
    "name": "FC Stein am Rhein",
    "sfvClubNumber": "11107",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1542/"
  },
  {
    "name": "FC Stäfa 1895",
    "sfvClubNumber": "11047",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.al-la.ch/desktopdefault.aspx/tabid-1221/v-1506/"
  },
  {
    "name": "FC Thalwil",
    "sfvClubNumber": "11048",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.el-pl.ch/desktopdefault.aspx/tabid-1212/v-1507/"
  },
  {
    "name": "FC Thayngen",
    "sfvClubNumber": "11108",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1543/"
  },
  {
    "name": "FC Tuggen",
    "sfvClubNumber": "11747",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.el-pl.ch/desktopdefault.aspx/tabid-1212/v-1638/"
  },
  {
    "name": "FC Turbenthal",
    "sfvClubNumber": "11049",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1508/"
  },
  {
    "name": "FC Turkuaz Zürich",
    "sfvClubNumber": "11535",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-478845/"
  },
  {
    "name": "FC Töss",
    "sfvClubNumber": "11260",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1554/"
  },
  {
    "name": "FC Tössfeld",
    "sfvClubNumber": "11261",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1555/"
  },
  {
    "name": "FC Uitikon",
    "sfvClubNumber": "11059",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1518/"
  },
  {
    "name": "FC United Zürich",
    "sfvClubNumber": "11517",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1617/"
  },
  {
    "name": "FC Unterstrass",
    "sfvClubNumber": "11492",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1593/"
  },
  {
    "name": "FC Urdorf",
    "sfvClubNumber": "11069",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1527/"
  },
  {
    "name": "FC Uster",
    "sfvClubNumber": "11050",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.al-la.ch/desktopdefault.aspx/tabid-1221/v-1509/"
  },
  {
    "name": "FC Volketswil",
    "sfvClubNumber": "11075",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1532/"
  },
  {
    "name": "FC Wald",
    "sfvClubNumber": "11052",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1511/"
  },
  {
    "name": "FC Wallisellen",
    "sfvClubNumber": "11053",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1512/"
  },
  {
    "name": "FC Weisslingen",
    "sfvClubNumber": "11054",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1513/"
  },
  {
    "name": "FC Wettswil-Bonstetten",
    "sfvClubNumber": "11060",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.el-pl.ch/desktopdefault.aspx/tabid-1212/v-1519/"
  },
  {
    "name": "FC Wetzikon",
    "sfvClubNumber": "11055",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1514/"
  },
  {
    "name": "FC Wiedikon ZH",
    "sfvClubNumber": "11494",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1595/"
  },
  {
    "name": "FC Wiesendangen",
    "sfvClubNumber": "11265",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1559/"
  },
  {
    "name": "FC Winterthur",
    "sfvClubNumber": "11263",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1557/"
  },
  {
    "name": "FC Winterthur AG",
    "sfvClubNumber": "11703",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-876315/"
  },
  {
    "name": "FC Witikon",
    "sfvClubNumber": "11496",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1597/"
  },
  {
    "name": "FC Wollerau",
    "sfvClubNumber": "11765",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1641/"
  },
  {
    "name": "FC Wollishofen",
    "sfvClubNumber": "11497",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1598/"
  },
  {
    "name": "FC Wädenswil",
    "sfvClubNumber": "11051",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1510/"
  },
  {
    "name": "FC Wülflingen",
    "sfvClubNumber": "11264",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1558/"
  },
  {
    "name": "FC Zürich",
    "sfvClubNumber": "11499",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1600/"
  },
  {
    "name": "FC Zürich Frauen",
    "sfvClubNumber": "11548",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-691582/"
  },
  {
    "name": "FC Zürich-Affoltern",
    "sfvClubNumber": "11467",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1568/"
  },
  {
    "name": "FFC Lionesses",
    "sfvClubNumber": "11456",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1759716/"
  },
  {
    "name": "FR Black",
    "sfvClubNumber": "11538",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-478854/"
  },
  {
    "name": "FR Soccer",
    "sfvClubNumber": "11071",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-691581/"
  },
  {
    "name": "Fussballclub GC Frauenfussball",
    "sfvClubNumber": "11705",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1695142/"
  },
  {
    "name": "Fussballverband Region Zürich",
    "sfvClubNumber": "11000",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-624321/"
  },
  {
    "name": "Futsal Club Schaffhausen",
    "sfvClubNumber": "11271",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1455582/"
  },
  {
    "name": "G.S.I. Rümlang 1964",
    "sfvClubNumber": "11064",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1523/"
  },
  {
    "name": "Grasshopper Club Zürich",
    "sfvClubNumber": "11476",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1577/"
  },
  {
    "name": "Grasshopper Fussball AG",
    "sfvClubNumber": "11700",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-777822/"
  },
  {
    "name": "Inter Club Zurigo",
    "sfvClubNumber": "11511",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1612/"
  },
  {
    "name": "Neudikids Academy",
    "sfvClubNumber": "11457",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1759719/"
  },
  {
    "name": "NK Croatia Zürich",
    "sfvClubNumber": "11524",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1624/"
  },
  {
    "name": "NK Dinamo Schaffhausen",
    "sfvClubNumber": "11116",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-807615/"
  },
  {
    "name": "NK Hajduk Zürich",
    "sfvClubNumber": "11533",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1633/"
  },
  {
    "name": "Racing Club ZH",
    "sfvClubNumber": "11485",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1586/"
  },
  {
    "name": "SC Hegi Winterthur",
    "sfvClubNumber": "11267",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1561/"
  },
  {
    "name": "SC Post Winterthur",
    "sfvClubNumber": "11259",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1553/"
  },
  {
    "name": "SC Siebnen",
    "sfvClubNumber": "11746",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1637/"
  },
  {
    "name": "SC Veltheim",
    "sfvClubNumber": "11262",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1556/"
  },
  {
    "name": "SC Winterthur United",
    "sfvClubNumber": "11256",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1550/"
  },
  {
    "name": "SC Wipkingen ZH",
    "sfvClubNumber": "11495",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1596/"
  },
  {
    "name": "SC YF Juventus",
    "sfvClubNumber": "11498",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.el-pl.ch/desktopdefault.aspx/tabid-1212/v-1599/"
  },
  {
    "name": "SC Zollikon",
    "sfvClubNumber": "11066",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1524/"
  },
  {
    "name": "Sportclub Hedingen",
    "sfvClubNumber": "11119",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1363798/"
  },
  {
    "name": "Sporting Club Schaffhausen",
    "sfvClubNumber": "11114",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1549/"
  },
  {
    "name": "SV Höngg",
    "sfvClubNumber": "11478",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.al-la.ch/desktopdefault.aspx/tabid-1221/v-1579/"
  },
  {
    "name": "SV Rümlang",
    "sfvClubNumber": "11043",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1502/"
  },
  {
    "name": "SV Schaffhausen",
    "sfvClubNumber": "11106",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.al-la.ch/desktopdefault.aspx/tabid-1221/v-1541/"
  },
  {
    "name": "SV Seebach ZH",
    "sfvClubNumber": "11488",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1589/"
  },
  {
    "name": "SVA Megas Alexandros",
    "sfvClubNumber": "11556",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-876219/"
  },
  {
    "name": "U.S. Virtus Badolato",
    "sfvClubNumber": "11559",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1047556/"
  },
  {
    "name": "Unione Sportiva Calabrese",
    "sfvClubNumber": "11009",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1468/"
  },
  {
    "name": "US Avellino Zurigo",
    "sfvClubNumber": "11522",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1622/"
  },
  {
    "name": "VFC Neuhausen 90",
    "sfvClubNumber": "11103",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.fvrz.ch/desktopdefault.aspx/tabid-1186/v-1538/"
  },
  {
    "name": "Zürich City SC",
    "sfvClubNumber": "11560",
    "sourceRegionalAssociation": "Fussballverband Region Zürich",
    "sourceAssociationCode": "FVRZ",
    "regionalAssociation": "FVRZ",
    "clubUrl": "https://www.al-la.ch/desktopdefault.aspx/tabid-1221/v-1442451/"
  },
  {
    "name": "Blau Weiss Zug",
    "sfvClubNumber": "2557",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-1141255/"
  },
  {
    "name": "Eibuselection Club de Fútbol",
    "sfvClubNumber": "2556",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-1088583/"
  },
  {
    "name": "Elitesoccer",
    "sfvClubNumber": "2561",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-1761431/"
  },
  {
    "name": "Empire Futsal Club Ebikon",
    "sfvClubNumber": "2502",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-1320205/"
  },
  {
    "name": "Engelberger SC",
    "sfvClubNumber": "2338",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-341/"
  },
  {
    "name": "ESC Erstfeld",
    "sfvClubNumber": "2104",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-327/"
  },
  {
    "name": "FC Adligenswil",
    "sfvClubNumber": "2501",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-346/"
  },
  {
    "name": "FC Aegeri",
    "sfvClubNumber": "2601",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-393/"
  },
  {
    "name": "FC Alpnach",
    "sfvClubNumber": "2302",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-336/"
  },
  {
    "name": "FC Altbüron-Grossdietwil",
    "sfvClubNumber": "2549",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-387/"
  },
  {
    "name": "FC Altdorf",
    "sfvClubNumber": "2103",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-326/"
  },
  {
    "name": "FC Baar",
    "sfvClubNumber": "2604",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-394/"
  },
  {
    "name": "FC Brunnen",
    "sfvClubNumber": "2205",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-330/"
  },
  {
    "name": "FC Buttisholz",
    "sfvClubNumber": "2550",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-388/"
  },
  {
    "name": "FC Dagmersellen",
    "sfvClubNumber": "2507",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-347/"
  },
  {
    "name": "FC Dietwil",
    "sfvClubNumber": "2650",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-400/"
  },
  {
    "name": "FC Ebikon",
    "sfvClubNumber": "2508",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-348/"
  },
  {
    "name": "FC Emmenbrücke",
    "sfvClubNumber": "2510",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-350/"
  },
  {
    "name": "FC Entlebuch",
    "sfvClubNumber": "2547",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-385/"
  },
  {
    "name": "FC Eschenbach",
    "sfvClubNumber": "2512",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-352/"
  },
  {
    "name": "FC Escholzmatt-Marbach",
    "sfvClubNumber": "2511",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-351/"
  },
  {
    "name": "FC Flüelen",
    "sfvClubNumber": "2105",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-328/"
  },
  {
    "name": "FC Giswil",
    "sfvClubNumber": "2311",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-337/"
  },
  {
    "name": "FC Grosswangen-Ettiswil",
    "sfvClubNumber": "2517",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-357/"
  },
  {
    "name": "FC Gunzwil",
    "sfvClubNumber": "2513",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-353/"
  },
  {
    "name": "FC Hergiswil",
    "sfvClubNumber": "2414",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-344/"
  },
  {
    "name": "FC Hitzkirch",
    "sfvClubNumber": "2514",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-354/"
  },
  {
    "name": "FC Hochdorf",
    "sfvClubNumber": "2515",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-355/"
  },
  {
    "name": "FC Horw",
    "sfvClubNumber": "2516",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-356/"
  },
  {
    "name": "FC Hünenberg",
    "sfvClubNumber": "2652",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-614975/"
  },
  {
    "name": "FC Ibach",
    "sfvClubNumber": "2217",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.al-la.ch/desktopdefault.aspx/tabid-1221/v-332/"
  },
  {
    "name": "FC Inter Altstadt",
    "sfvClubNumber": "2534",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-374/"
  },
  {
    "name": "FC Kerns",
    "sfvClubNumber": "2337",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-340/"
  },
  {
    "name": "FC Kickers Luzern",
    "sfvClubNumber": "2522",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-362/"
  },
  {
    "name": "FC Knutwil",
    "sfvClubNumber": "2518",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-358/"
  },
  {
    "name": "FC Küssnacht a/R",
    "sfvClubNumber": "2220",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-333/"
  },
  {
    "name": "FC Littau",
    "sfvClubNumber": "2521",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-361/"
  },
  {
    "name": "FC Lungern",
    "sfvClubNumber": "2335",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-338/"
  },
  {
    "name": "FC Luzern",
    "sfvClubNumber": "2523",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-363/"
  },
  {
    "name": "FC Luzern Frauen",
    "sfvClubNumber": "2536",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-656369/"
  },
  {
    "name": "FC Luzern-Innerschweiz AG",
    "sfvClubNumber": "2700",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-777818/"
  },
  {
    "name": "FC Malters",
    "sfvClubNumber": "2527",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-367/"
  },
  {
    "name": "FC Meggen",
    "sfvClubNumber": "2528",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-368/"
  },
  {
    "name": "FC Muotathal",
    "sfvClubNumber": "2241",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-335/"
  },
  {
    "name": "FC Nottwil",
    "sfvClubNumber": "2551",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-389/"
  },
  {
    "name": "FC Perlen-Buchrain",
    "sfvClubNumber": "2530",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-370/"
  },
  {
    "name": "FC Rothenburg",
    "sfvClubNumber": "2533",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-373/"
  },
  {
    "name": "FC Rotkreuz",
    "sfvClubNumber": "2634",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.al-la.ch/desktopdefault.aspx/tabid-1221/v-396/"
  },
  {
    "name": "FC Ruswil",
    "sfvClubNumber": "2535",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-375/"
  },
  {
    "name": "FC Sachseln",
    "sfvClubNumber": "2339",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-342/"
  },
  {
    "name": "FC Sarnen",
    "sfvClubNumber": "2336",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-339/"
  },
  {
    "name": "FC Schattdorf",
    "sfvClubNumber": "2137",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-329/"
  },
  {
    "name": "FC Schenkon",
    "sfvClubNumber": "2506",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-1635849/"
  },
  {
    "name": "FC Schötz",
    "sfvClubNumber": "2538",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.el-pl.ch/desktopdefault.aspx/tabid-1212/v-376/"
  },
  {
    "name": "FC Schüpfheim",
    "sfvClubNumber": "2539",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-377/"
  },
  {
    "name": "FC Sempach",
    "sfvClubNumber": "2541",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-379/"
  },
  {
    "name": "FC Sins",
    "sfvClubNumber": "2540",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-378/"
  },
  {
    "name": "FC Stans",
    "sfvClubNumber": "2415",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-345/"
  },
  {
    "name": "FC Sursee",
    "sfvClubNumber": "2542",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.al-la.ch/desktopdefault.aspx/tabid-1221/v-380/"
  },
  {
    "name": "FC Südstern",
    "sfvClubNumber": "2526",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-366/"
  },
  {
    "name": "FC Triengen",
    "sfvClubNumber": "2548",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-386/"
  },
  {
    "name": "FC Walchwil",
    "sfvClubNumber": "2646",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-512938/"
  },
  {
    "name": "FC Wauwil-Egolzwil",
    "sfvClubNumber": "2553",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-391/"
  },
  {
    "name": "FC Willisau",
    "sfvClubNumber": "2544",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-382/"
  },
  {
    "name": "FC Wolhusen",
    "sfvClubNumber": "2545",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-383/"
  },
  {
    "name": "FC Zell",
    "sfvClubNumber": "2546",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-384/"
  },
  {
    "name": "Futsal Club Luzern",
    "sfvClubNumber": "2555",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-1053115/"
  },
  {
    "name": "Futsal United Baar",
    "sfvClubNumber": "2106",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-1085889/"
  },
  {
    "name": "Hildisrieder SV",
    "sfvClubNumber": "2520",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-360/"
  },
  {
    "name": "Innerschweizerischer Fussballverband",
    "sfvClubNumber": "2000",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-602662/"
  },
  {
    "name": "Luzerner SC",
    "sfvClubNumber": "2524",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-364/"
  },
  {
    "name": "MNK Kuna Futsal Küssnacht",
    "sfvClubNumber": "2102",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-876819/"
  },
  {
    "name": "Olympique Lucerne",
    "sfvClubNumber": "2537",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-1085907/"
  },
  {
    "name": "SC Buochs",
    "sfvClubNumber": "2406",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.el-pl.ch/desktopdefault.aspx/tabid-1212/v-343/"
  },
  {
    "name": "SC Cham",
    "sfvClubNumber": "2607",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.el-pl.ch/desktopdefault.aspx/tabid-1212/v-395/"
  },
  {
    "name": "SC Eich",
    "sfvClubNumber": "2552",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-390/"
  },
  {
    "name": "SC Emmen",
    "sfvClubNumber": "2509",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.al-la.ch/desktopdefault.aspx/tabid-1221/v-349/"
  },
  {
    "name": "SC Goldau",
    "sfvClubNumber": "2212",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.al-la.ch/desktopdefault.aspx/tabid-1221/v-331/"
  },
  {
    "name": "SC Kriens",
    "sfvClubNumber": "2519",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-359/"
  },
  {
    "name": "SC Menzingen",
    "sfvClubNumber": "2649",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-399/"
  },
  {
    "name": "SC Nebikon",
    "sfvClubNumber": "2529",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-369/"
  },
  {
    "name": "SC Obergeissenstein",
    "sfvClubNumber": "2525",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-365/"
  },
  {
    "name": "SC Reiden",
    "sfvClubNumber": "2531",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-371/"
  },
  {
    "name": "SC Schwyz",
    "sfvClubNumber": "2240",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-334/"
  },
  {
    "name": "SC Steinhausen",
    "sfvClubNumber": "2651",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-401/"
  },
  {
    "name": "SK Root",
    "sfvClubNumber": "2532",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-372/"
  },
  {
    "name": "Team Zugerland",
    "sfvClubNumber": "2563",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://org.football.ch/desktopdefault.aspx/tabid-3261/v-1833805/"
  },
  {
    "name": "UNIQUE Football Club Lucerne",
    "sfvClubNumber": "2560",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-1699812/"
  },
  {
    "name": "Weggiser SC",
    "sfvClubNumber": "2543",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.ifv.ch/desktopdefault.aspx/tabid-1249/v-381/"
  },
  {
    "name": "Zug 94",
    "sfvClubNumber": "2647",
    "sourceRegionalAssociation": "Innerschweizerischer Fussballverband",
    "sourceAssociationCode": "IFV",
    "regionalAssociation": "IFV",
    "clubUrl": "https://www.el-pl.ch/desktopdefault.aspx/tabid-1212/v-397/"
  },
  {
    "name": "AC Bregaglia",
    "sfvClubNumber": "12187",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1680/"
  },
  {
    "name": "Appenzeller Kantonal Fussballverband",
    "sfvClubNumber": "12500",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-569767/"
  },
  {
    "name": "AS Calcio Kreuzlingen",
    "sfvClubNumber": "12643",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1789/"
  },
  {
    "name": "BSC Jona SG",
    "sfvClubNumber": "12102",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-840618/"
  },
  {
    "name": "Bündner Fussballverband",
    "sfvClubNumber": "12100",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-569769/"
  },
  {
    "name": "CB Laax",
    "sfvClubNumber": "12141",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1668/"
  },
  {
    "name": "CB Lumnezia",
    "sfvClubNumber": "12134",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-543794/"
  },
  {
    "name": "CB Scuol",
    "sfvClubNumber": "12184",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1677/"
  },
  {
    "name": "CB Surses",
    "sfvClubNumber": "12209",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1690/"
  },
  {
    "name": "CB Trun/Rabius",
    "sfvClubNumber": "12185",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1678/"
  },
  {
    "name": "Chur 97",
    "sfvClubNumber": "12118",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1649/"
  },
  {
    "name": "FC Abtwil-Engelburg",
    "sfvClubNumber": "12398",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1761/"
  },
  {
    "name": "FC Altstätten",
    "sfvClubNumber": "12303",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.al-la.ch/desktopdefault.aspx/tabid-1221/v-1691/"
  },
  {
    "name": "FC Amriswil",
    "sfvClubNumber": "12604",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1778/"
  },
  {
    "name": "FC Appenzell",
    "sfvClubNumber": "12505",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1774/"
  },
  {
    "name": "FC Arbon 05",
    "sfvClubNumber": "12606",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1779/"
  },
  {
    "name": "FC Au-Berneck 05",
    "sfvClubNumber": "12304",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-691587/"
  },
  {
    "name": "FC Bad Ragaz",
    "sfvClubNumber": "12309",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1693/"
  },
  {
    "name": "FC Balzers",
    "sfvClubNumber": "12901",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.al-la.ch/desktopdefault.aspx/tabid-1221/v-1811/"
  },
  {
    "name": "FC Bazenheid",
    "sfvClubNumber": "12310",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1694/"
  },
  {
    "name": "FC Besa",
    "sfvClubNumber": "12385",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1748/"
  },
  {
    "name": "FC Bischofszell",
    "sfvClubNumber": "12611",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1782/"
  },
  {
    "name": "FC Bonaduz",
    "sfvClubNumber": "12112",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1646/"
  },
  {
    "name": "FC Buchs",
    "sfvClubNumber": "12313",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1697/"
  },
  {
    "name": "FC Bühler",
    "sfvClubNumber": "12506",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1775/"
  },
  {
    "name": "FC Bütschwil",
    "sfvClubNumber": "12315",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1699/"
  },
  {
    "name": "FC Celerina",
    "sfvClubNumber": "12117",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1648/"
  },
  {
    "name": "FC Davos",
    "sfvClubNumber": "12123",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1654/"
  },
  {
    "name": "FC Diepoldsau-Schmitter",
    "sfvClubNumber": "12324",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1702/"
  },
  {
    "name": "FC Dussnang",
    "sfvClubNumber": "12627",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1783/"
  },
  {
    "name": "FC Ebnat-Kappel",
    "sfvClubNumber": "12400",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1763/"
  },
  {
    "name": "FC Eggersriet",
    "sfvClubNumber": "12438",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-503847/"
  },
  {
    "name": "FC Ems",
    "sfvClubNumber": "12126",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1657/"
  },
  {
    "name": "FC Eschenbach",
    "sfvClubNumber": "12399",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1762/"
  },
  {
    "name": "FC Eschlikon",
    "sfvClubNumber": "12695",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1801/"
  },
  {
    "name": "FC Flawil",
    "sfvClubNumber": "12328",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1703/"
  },
  {
    "name": "FC Flums",
    "sfvClubNumber": "12329",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1704/"
  },
  {
    "name": "FC Fortuna SG",
    "sfvClubNumber": "12365",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1728/"
  },
  {
    "name": "FC Frauenfeld",
    "sfvClubNumber": "12630",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.al-la.ch/desktopdefault.aspx/tabid-1221/v-1784/"
  },
  {
    "name": "FC Gams",
    "sfvClubNumber": "12331",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1705/"
  },
  {
    "name": "FC Glarus",
    "sfvClubNumber": "12832",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1804/"
  },
  {
    "name": "FC Gossau",
    "sfvClubNumber": "12334",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.el-pl.ch/desktopdefault.aspx/tabid-1212/v-1707/"
  },
  {
    "name": "FC Grabs",
    "sfvClubNumber": "12335",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1708/"
  },
  {
    "name": "FC Haag",
    "sfvClubNumber": "12337",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1710/"
  },
  {
    "name": "FC Heiden",
    "sfvClubNumber": "12436",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1770/"
  },
  {
    "name": "FC Henau",
    "sfvClubNumber": "12336",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1709/"
  },
  {
    "name": "FC Herisau",
    "sfvClubNumber": "12437",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1771/"
  },
  {
    "name": "FC Juventus SG",
    "sfvClubNumber": "12382",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1745/"
  },
  {
    "name": "FC Kirchberg",
    "sfvClubNumber": "12339",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1711/"
  },
  {
    "name": "FC Kosova 19",
    "sfvClubNumber": "12440",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1417204/"
  },
  {
    "name": "FC Kreuzlingen",
    "sfvClubNumber": "12641",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.el-pl.ch/desktopdefault.aspx/tabid-1212/v-1787/"
  },
  {
    "name": "FC KS-Sulgen",
    "sfvClubNumber": "12640",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1786/"
  },
  {
    "name": "FC Landquart",
    "sfvClubNumber": "12144",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-544425/"
  },
  {
    "name": "FC Lenzerheide Valbella",
    "sfvClubNumber": "12191",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1684/"
  },
  {
    "name": "FC Linth 04",
    "sfvClubNumber": "12850",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.al-la.ch/desktopdefault.aspx/tabid-1221/v-653457/"
  },
  {
    "name": "FC Littenheid",
    "sfvClubNumber": "12696",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1802/"
  },
  {
    "name": "FC Lusitanos de Samedan",
    "sfvClubNumber": "12133",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-512914/"
  },
  {
    "name": "FC Mels",
    "sfvClubNumber": "12344",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1713/"
  },
  {
    "name": "FC Mladost 74",
    "sfvClubNumber": "12194",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1316769/"
  },
  {
    "name": "FC Montlingen",
    "sfvClubNumber": "12345",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1714/"
  },
  {
    "name": "FC Märstetten",
    "sfvClubNumber": "12644",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1073562/"
  },
  {
    "name": "FC Münchwilen",
    "sfvClubNumber": "12646",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1790/"
  },
  {
    "name": "FC Münsterlingen",
    "sfvClubNumber": "12647",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1791/"
  },
  {
    "name": "FC Neckertal-Degersheim",
    "sfvClubNumber": "12397",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1760/"
  },
  {
    "name": "FC Netstal",
    "sfvClubNumber": "12849",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1807/"
  },
  {
    "name": "FC Neukirch-Egnach",
    "sfvClubNumber": "12609",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-512939/"
  },
  {
    "name": "FC NextGen. United",
    "sfvClubNumber": "12320",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1823483/"
  },
  {
    "name": "FC Niederstetten",
    "sfvClubNumber": "12350",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1715/"
  },
  {
    "name": "FC Niederwil",
    "sfvClubNumber": "12401",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1764/"
  },
  {
    "name": "FC Orion Chur",
    "sfvClubNumber": "12121",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1652/"
  },
  {
    "name": "FC Pfyn",
    "sfvClubNumber": "12652",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1792/"
  },
  {
    "name": "FC Rapperswil-Jona",
    "sfvClubNumber": "12355",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1718/"
  },
  {
    "name": "FC Rapperswil-Jona 1928 AG",
    "sfvClubNumber": "12703",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1365462/"
  },
  {
    "name": "FC Rebstein",
    "sfvClubNumber": "12356",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1719/"
  },
  {
    "name": "FC Rheineck",
    "sfvClubNumber": "12358",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1721/"
  },
  {
    "name": "FC Rhäzüns",
    "sfvClubNumber": "12159",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1743648/"
  },
  {
    "name": "FC Rickenbach",
    "sfvClubNumber": "12386",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1749/"
  },
  {
    "name": "FC Romanshorn",
    "sfvClubNumber": "12659",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1793/"
  },
  {
    "name": "FC Rorschach-Goldach 17",
    "sfvClubNumber": "12319",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.al-la.ch/desktopdefault.aspx/tabid-1221/v-1318140/"
  },
  {
    "name": "FC Rorschacherberg",
    "sfvClubNumber": "12359",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1722/"
  },
  {
    "name": "FC Rotmonten SG",
    "sfvClubNumber": "12368",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1731/"
  },
  {
    "name": "FC Ruggell",
    "sfvClubNumber": "12904",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.al-la.ch/desktopdefault.aspx/tabid-1221/v-1814/"
  },
  {
    "name": "FC Rüthi",
    "sfvClubNumber": "12362",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1725/"
  },
  {
    "name": "FC Rüti GL",
    "sfvClubNumber": "12863",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1810/"
  },
  {
    "name": "FC Sarajevo 92",
    "sfvClubNumber": "12435",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1769/"
  },
  {
    "name": "FC Sargans",
    "sfvClubNumber": "12372",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1735/"
  },
  {
    "name": "FC Schaan",
    "sfvClubNumber": "12905",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1815/"
  },
  {
    "name": "FC Schmerikon",
    "sfvClubNumber": "12374",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1737/"
  },
  {
    "name": "FC Schwanden",
    "sfvClubNumber": "12833",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1805/"
  },
  {
    "name": "FC Sedrun/Disentis",
    "sfvClubNumber": "12136",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-821136/"
  },
  {
    "name": "FC Sevelen",
    "sfvClubNumber": "12375",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1738/"
  },
  {
    "name": "FC Sirnach",
    "sfvClubNumber": "12676",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1794/"
  },
  {
    "name": "FC Speicher",
    "sfvClubNumber": "12477",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1773/"
  },
  {
    "name": "FC St. Gallen",
    "sfvClubNumber": "12366",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1729/"
  },
  {
    "name": "FC St. Gallen 1879 AG",
    "sfvClubNumber": "12700",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-777835/"
  },
  {
    "name": "FC St. Margrethen",
    "sfvClubNumber": "12370",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1733/"
  },
  {
    "name": "FC St. Otmar",
    "sfvClubNumber": "12371",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1734/"
  },
  {
    "name": "FC Staad",
    "sfvClubNumber": "12378",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1741/"
  },
  {
    "name": "FC Steckborn",
    "sfvClubNumber": "12679",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1795/"
  },
  {
    "name": "FC Steinach",
    "sfvClubNumber": "12380",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1743/"
  },
  {
    "name": "FC Stublla United",
    "sfvClubNumber": "12105",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1798335/"
  },
  {
    "name": "FC Taminatal",
    "sfvClubNumber": "12317",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1701/"
  },
  {
    "name": "FC Teufen",
    "sfvClubNumber": "12450",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1772/"
  },
  {
    "name": "FC Thurbord Alt St. Johann",
    "sfvClubNumber": "12352",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1146132/"
  },
  {
    "name": "FC Thusis/Cazis",
    "sfvClubNumber": "12182",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1675/"
  },
  {
    "name": "FC Tobel-Affeltrangen 1946",
    "sfvClubNumber": "12683",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1798/"
  },
  {
    "name": "FC Triesen",
    "sfvClubNumber": "12906",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1816/"
  },
  {
    "name": "FC Triesenberg",
    "sfvClubNumber": "12903",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1813/"
  },
  {
    "name": "FC Trübbach",
    "sfvClubNumber": "12384",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1747/"
  },
  {
    "name": "FC Tägerwilen",
    "sfvClubNumber": "12681",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1797/"
  },
  {
    "name": "FC Untervaz",
    "sfvClubNumber": "12186",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1679/"
  },
  {
    "name": "FC Urnäsch",
    "sfvClubNumber": "12507",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1776/"
  },
  {
    "name": "FC Uznach",
    "sfvClubNumber": "12387",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1750/"
  },
  {
    "name": "FC Uzwil",
    "sfvClubNumber": "12388",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.al-la.ch/desktopdefault.aspx/tabid-1221/v-1751/"
  },
  {
    "name": "FC Vaduz",
    "sfvClubNumber": "12907",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1817/"
  },
  {
    "name": "FC Vaduz-Lie AG",
    "sfvClubNumber": "12701",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-777837/"
  },
  {
    "name": "FC Wagen",
    "sfvClubNumber": "12393",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1756/"
  },
  {
    "name": "FC Waldkirch-Bernhardzell 1997",
    "sfvClubNumber": "12338",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1318592/"
  },
  {
    "name": "FC Walenstadt",
    "sfvClubNumber": "12390",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1753/"
  },
  {
    "name": "FC Wattwil Bunt 1929",
    "sfvClubNumber": "12439",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-875796/"
  },
  {
    "name": "FC Weesen",
    "sfvClubNumber": "12392",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.al-la.ch/desktopdefault.aspx/tabid-1221/v-1755/"
  },
  {
    "name": "FC Weinfelden-Bürglen",
    "sfvClubNumber": "12693",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1799/"
  },
  {
    "name": "FC Widnau",
    "sfvClubNumber": "12394",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.el-pl.ch/desktopdefault.aspx/tabid-1212/v-1757/"
  },
  {
    "name": "FC Wil 1900",
    "sfvClubNumber": "12395",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1758/"
  },
  {
    "name": "FC Wil 1900 AG",
    "sfvClubNumber": "12702",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-777838/"
  },
  {
    "name": "FC Winkeln SG",
    "sfvClubNumber": "12369",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1732/"
  },
  {
    "name": "FC Wittenbach",
    "sfvClubNumber": "12396",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1759/"
  },
  {
    "name": "FC Wängi",
    "sfvClubNumber": "12694",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1800/"
  },
  {
    "name": "FC Zuzwil",
    "sfvClubNumber": "12404",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1767/"
  },
  {
    "name": "FK Jedinstvo SG",
    "sfvClubNumber": "12353",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1716/"
  },
  {
    "name": "Futsal Club Benfica",
    "sfvClubNumber": "12103",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-799958/"
  },
  {
    "name": "Futsal Golden Lions",
    "sfvClubNumber": "12602",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1375355/"
  },
  {
    "name": "Glarner Kantonal-Fussballverband",
    "sfvClubNumber": "12800",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-569772/"
  },
  {
    "name": "KF Dardania St. Gallen",
    "sfvClubNumber": "12403",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.al-la.ch/desktopdefault.aspx/tabid-1221/v-1766/"
  },
  {
    "name": "KF Labinoti",
    "sfvClubNumber": "12603",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1554300/"
  },
  {
    "name": "LCF Academy",
    "sfvClubNumber": "12660",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1823526/"
  },
  {
    "name": "MNK Croatia 97",
    "sfvClubNumber": "12101",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-840612/"
  },
  {
    "name": "NK Ban",
    "sfvClubNumber": "12405",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1768/"
  },
  {
    "name": "Ostschweizer Fussballverband",
    "sfvClubNumber": "12000",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-624323/"
  },
  {
    "name": "SC Aadorf",
    "sfvClubNumber": "12601",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1777/"
  },
  {
    "name": "SC Berg",
    "sfvClubNumber": "12608",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1781/"
  },
  {
    "name": "SC Bronschhofen",
    "sfvClubNumber": "12312",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1696/"
  },
  {
    "name": "SC Brühl St. Gallen",
    "sfvClubNumber": "12364",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.el-pl.ch/desktopdefault.aspx/tabid-1212/v-1727/"
  },
  {
    "name": "SC HOTA St. Gallen",
    "sfvClubNumber": "12340",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1617841/"
  },
  {
    "name": "SC Rhäzüns",
    "sfvClubNumber": "12115",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-821497/"
  },
  {
    "name": "St. Galler Kantonal-Fussballverband",
    "sfvClubNumber": "12300",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-569774/"
  },
  {
    "name": "Thurgauer Fussballverband",
    "sfvClubNumber": "12600",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-569778/"
  },
  {
    "name": "US Danis-Tavanasa",
    "sfvClubNumber": "12122",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1653/"
  },
  {
    "name": "US Rueun",
    "sfvClubNumber": "12188",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-1681/"
  },
  {
    "name": "US Schluein Ilanz",
    "sfvClubNumber": "12145",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-577184/"
  },
  {
    "name": "USV Eschen/Mauren",
    "sfvClubNumber": "12902",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.el-pl.ch/desktopdefault.aspx/tabid-1212/v-1812/"
  },
  {
    "name": "Valposchiavo Calcio",
    "sfvClubNumber": "12135",
    "sourceRegionalAssociation": "Ostschweizer Fussballverband",
    "sourceAssociationCode": "OFV",
    "regionalAssociation": "OFV",
    "clubUrl": "https://www.ofv.swiss/desktopdefault.aspx/tabid-1234/v-577175/"
  },
  {
    "name": "ASI Superga 1957",
    "sfvClubNumber": "13071",
    "sourceRegionalAssociation": "Solothurner Fussballverband",
    "sourceAssociationCode": "SOFV",
    "regionalAssociation": "SOFV",
    "clubUrl": "https://www.sofv.ch/desktopdefault.aspx/tabid-1187/v-1495722/"
  },
  {
    "name": "CIS Solettese",
    "sfvClubNumber": "13030",
    "sourceRegionalAssociation": "Solothurner Fussballverband",
    "sourceAssociationCode": "SOFV",
    "regionalAssociation": "SOFV",
    "clubUrl": "https://www.sofv.ch/desktopdefault.aspx/tabid-1187/v-1846/"
  },
  {
    "name": "F.K. Bratstvo",
    "sfvClubNumber": "13057",
    "sourceRegionalAssociation": "Solothurner Fussballverband",
    "sourceAssociationCode": "SOFV",
    "regionalAssociation": "SOFV",
    "clubUrl": "https://www.sofv.ch/desktopdefault.aspx/tabid-1187/v-1869/"
  },
  {
    "name": "FC Attiswil",
    "sfvClubNumber": "13842",
    "sourceRegionalAssociation": "Solothurner Fussballverband",
    "sourceAssociationCode": "SOFV",
    "regionalAssociation": "SOFV",
    "clubUrl": "https://www.sofv.ch/desktopdefault.aspx/tabid-1187/v-1880/"
  },
  {
    "name": "FC Azzurri Niedergösgen",
    "sfvClubNumber": "13023",
    "sourceRegionalAssociation": "Solothurner Fussballverband",
    "sourceAssociationCode": "SOFV",
    "regionalAssociation": "SOFV",
    "clubUrl": "https://www.sofv.ch/desktopdefault.aspx/tabid-1187/v-319/"
  },
  {
    "name": "FC Bellach",
    "sfvClubNumber": "13001",
    "sourceRegionalAssociation": "Solothurner Fussballverband",
    "sourceAssociationCode": "SOFV",
    "regionalAssociation": "SOFV",
    "clubUrl": "https://www.sofv.ch/desktopdefault.aspx/tabid-1187/v-1818/"
  },
  {
    "name": "FC Bettlach",
    "sfvClubNumber": "13002",
    "sourceRegionalAssociation": "Solothurner Fussballverband",
    "sourceAssociationCode": "SOFV",
    "regionalAssociation": "SOFV",
    "clubUrl": "https://www.sofv.ch/desktopdefault.aspx/tabid-1187/v-1819/"
  },
  {
    "name": "FC Biberist",
    "sfvClubNumber": "13003",
    "sourceRegionalAssociation": "Solothurner Fussballverband",
    "sourceAssociationCode": "SOFV",
    "regionalAssociation": "SOFV",
    "clubUrl": "https://www.sofv.ch/desktopdefault.aspx/tabid-1187/v-1820/"
  },
  {
    "name": "FC Canspor",
    "sfvClubNumber": "13041",
    "sourceRegionalAssociation": "Solothurner Fussballverband",
    "sourceAssociationCode": "SOFV",
    "regionalAssociation": "SOFV",
    "clubUrl": "https://www.sofv.ch/desktopdefault.aspx/tabid-1187/v-1258861/"
  },
  {
    "name": "FC Deitingen",
    "sfvClubNumber": "13004",
    "sourceRegionalAssociation": "Solothurner Fussballverband",
    "sourceAssociationCode": "SOFV",
    "regionalAssociation": "SOFV",
    "clubUrl": "https://www.sofv.ch/desktopdefault.aspx/tabid-1187/v-1821/"
  },
  {
    "name": "FC Dulliken",
    "sfvClubNumber": "13006",
    "sourceRegionalAssociation": "Solothurner Fussballverband",
    "sourceAssociationCode": "SOFV",
    "regionalAssociation": "SOFV",
    "clubUrl": "https://www.sofv.ch/desktopdefault.aspx/tabid-1187/v-1823/"
  },
  {
    "name": "FC Däniken-Gretzenbach",
    "sfvClubNumber": "13063",
    "sourceRegionalAssociation": "Solothurner Fussballverband",
    "sourceAssociationCode": "SOFV",
    "regionalAssociation": "SOFV",
    "clubUrl": "https://www.sofv.ch/desktopdefault.aspx/tabid-1187/v-613860/"
  },
  {
    "name": "FC Egerkingen",
    "sfvClubNumber": "13007",
    "sourceRegionalAssociation": "Solothurner Fussballverband",
    "sourceAssociationCode": "SOFV",
    "regionalAssociation": "SOFV",
    "clubUrl": "https://www.sofv.ch/desktopdefault.aspx/tabid-1187/v-1824/"
  },
  {
    "name": "FC Fortuna Olten",
    "sfvClubNumber": "13038",
    "sourceRegionalAssociation": "Solothurner Fussballverband",
    "sourceAssociationCode": "SOFV",
    "regionalAssociation": "SOFV",
    "clubUrl": "https://www.sofv.ch/desktopdefault.aspx/tabid-1187/v-1853/"
  },
  {
    "name": "FC Gerlafingen",
    "sfvClubNumber": "13010",
    "sourceRegionalAssociation": "Solothurner Fussballverband",
    "sourceAssociationCode": "SOFV",
    "regionalAssociation": "SOFV",
    "clubUrl": "https://www.sofv.ch/desktopdefault.aspx/tabid-1187/v-1827/"
  },
  {
    "name": "FC Grenchen 15",
    "sfvClubNumber": "13012",
    "sourceRegionalAssociation": "Solothurner Fussballverband",
    "sourceAssociationCode": "SOFV",
    "regionalAssociation": "SOFV",
    "clubUrl": "https://www.al-la.ch/desktopdefault.aspx/tabid-1221/v-1829/"
  },
  {
    "name": "FC Hägendorf",
    "sfvClubNumber": "13014",
    "sourceRegionalAssociation": "Solothurner Fussballverband",
    "sourceAssociationCode": "SOFV",
    "regionalAssociation": "SOFV",
    "clubUrl": "https://www.sofv.ch/desktopdefault.aspx/tabid-1187/v-1831/"
  },
  {
    "name": "FC Härkingen",
    "sfvClubNumber": "13015",
    "sourceRegionalAssociation": "Solothurner Fussballverband",
    "sourceAssociationCode": "SOFV",
    "regionalAssociation": "SOFV",
    "clubUrl": "https://www.sofv.ch/desktopdefault.aspx/tabid-1187/v-1832/"
  },
  {
    "name": "FC Iliria",
    "sfvClubNumber": "13051",
    "sourceRegionalAssociation": "Solothurner Fussballverband",
    "sourceAssociationCode": "SOFV",
    "regionalAssociation": "SOFV",
    "clubUrl": "https://www.sofv.ch/desktopdefault.aspx/tabid-1187/v-1864/"
  },
  {
    "name": "FC Juventus",
    "sfvClubNumber": "13055",
    "sourceRegionalAssociation": "Solothurner Fussballverband",
    "sourceAssociationCode": "SOFV",
    "regionalAssociation": "SOFV",
    "clubUrl": "https://www.sofv.ch/desktopdefault.aspx/tabid-1187/v-1867/"
  },
  {
    "name": "FC Kappel",
    "sfvClubNumber": "13016",
    "sourceRegionalAssociation": "Solothurner Fussballverband",
    "sourceAssociationCode": "SOFV",
    "regionalAssociation": "SOFV",
    "clubUrl": "https://www.sofv.ch/desktopdefault.aspx/tabid-1187/v-1833/"
  },
  {
    "name": "FC Kestenholz",
    "sfvClubNumber": "13017",
    "sourceRegionalAssociation": "Solothurner Fussballverband",
    "sourceAssociationCode": "SOFV",
    "regionalAssociation": "SOFV",
    "clubUrl": "https://www.sofv.ch/desktopdefault.aspx/tabid-1187/v-1834/"
  },
  {
    "name": "FC Klus-Balsthal",
    "sfvClubNumber": "13018",
    "sourceRegionalAssociation": "Solothurner Fussballverband",
    "sourceAssociationCode": "SOFV",
    "regionalAssociation": "SOFV",
    "clubUrl": "https://www.sofv.ch/desktopdefault.aspx/tabid-1187/v-1835/"
  },
  {
    "name": "FC Leuzigen",
    "sfvClubNumber": "13820",
    "sourceRegionalAssociation": "Solothurner Fussballverband",
    "sourceAssociationCode": "SOFV",
    "regionalAssociation": "SOFV",
    "clubUrl": "https://www.sofv.ch/desktopdefault.aspx/tabid-1187/v-1875/"
  },
  {
    "name": "FC Lommiswil",
    "sfvClubNumber": "13044",
    "sourceRegionalAssociation": "Solothurner Fussballverband",
    "sourceAssociationCode": "SOFV",
    "regionalAssociation": "SOFV",
    "clubUrl": "https://www.sofv.ch/desktopdefault.aspx/tabid-1187/v-1858/"
  },
  {
    "name": "FC Luterbach",
    "sfvClubNumber": "13021",
    "sourceRegionalAssociation": "Solothurner Fussballverband",
    "sourceAssociationCode": "SOFV",
    "regionalAssociation": "SOFV",
    "clubUrl": "https://www.sofv.ch/desktopdefault.aspx/tabid-1187/v-1838/"
  },
  {
    "name": "FC Mümliswil",
    "sfvClubNumber": "13022",
    "sourceRegionalAssociation": "Solothurner Fussballverband",
    "sourceAssociationCode": "SOFV",
    "regionalAssociation": "SOFV",
    "clubUrl": "https://www.sofv.ch/desktopdefault.aspx/tabid-1187/v-1839/"
  },
  {
    "name": "FC Niederbipp",
    "sfvClubNumber": "13823",
    "sourceRegionalAssociation": "Solothurner Fussballverband",
    "sourceAssociationCode": "SOFV",
    "regionalAssociation": "SOFV",
    "clubUrl": "https://www.sofv.ch/desktopdefault.aspx/tabid-1187/v-1876/"
  },
  {
    "name": "FC Oensingen",
    "sfvClubNumber": "13024",
    "sourceRegionalAssociation": "Solothurner Fussballverband",
    "sourceAssociationCode": "SOFV",
    "regionalAssociation": "SOFV",
    "clubUrl": "https://www.sofv.ch/desktopdefault.aspx/tabid-1187/v-1840/"
  },
  {
    "name": "FC Olten",
    "sfvClubNumber": "13026",
    "sourceRegionalAssociation": "Solothurner Fussballverband",
    "sourceAssociationCode": "SOFV",
    "regionalAssociation": "SOFV",
    "clubUrl": "https://www.sofv.ch/desktopdefault.aspx/tabid-1187/v-1842/"
  },
  {
    "name": "FC Post Solothurn",
    "sfvClubNumber": "13033",
    "sourceRegionalAssociation": "Solothurner Fussballverband",
    "sourceAssociationCode": "SOFV",
    "regionalAssociation": "SOFV",
    "clubUrl": "https://www.sofv.ch/desktopdefault.aspx/tabid-1187/v-1848/"
  },
  {
    "name": "FC Riedholz",
    "sfvClubNumber": "13020",
    "sourceRegionalAssociation": "Solothurner Fussballverband",
    "sourceAssociationCode": "SOFV",
    "regionalAssociation": "SOFV",
    "clubUrl": "https://www.sofv.ch/desktopdefault.aspx/tabid-1187/v-1837/"
  },
  {
    "name": "FC Rüttenen",
    "sfvClubNumber": "13027",
    "sourceRegionalAssociation": "Solothurner Fussballverband",
    "sourceAssociationCode": "SOFV",
    "regionalAssociation": "SOFV",
    "clubUrl": "https://www.sofv.ch/desktopdefault.aspx/tabid-1187/v-1843/"
  },
  {
    "name": "FC Selzach",
    "sfvClubNumber": "13029",
    "sourceRegionalAssociation": "Solothurner Fussballverband",
    "sourceAssociationCode": "SOFV",
    "regionalAssociation": "SOFV",
    "clubUrl": "https://www.sofv.ch/desktopdefault.aspx/tabid-1187/v-1845/"
  },
  {
    "name": "FC Solothurn",
    "sfvClubNumber": "13034",
    "sourceRegionalAssociation": "Solothurner Fussballverband",
    "sourceAssociationCode": "SOFV",
    "regionalAssociation": "SOFV",
    "clubUrl": "https://www.el-pl.ch/desktopdefault.aspx/tabid-1212/v-1849/"
  },
  {
    "name": "FC Subingen",
    "sfvClubNumber": "13035",
    "sourceRegionalAssociation": "Solothurner Fussballverband",
    "sourceAssociationCode": "SOFV",
    "regionalAssociation": "SOFV",
    "clubUrl": "https://www.sofv.ch/desktopdefault.aspx/tabid-1187/v-1850/"
  },
  {
    "name": "FC Trimbach",
    "sfvClubNumber": "13036",
    "sourceRegionalAssociation": "Solothurner Fussballverband",
    "sourceAssociationCode": "SOFV",
    "regionalAssociation": "SOFV",
    "clubUrl": "https://www.sofv.ch/desktopdefault.aspx/tabid-1187/v-1851/"
  },
  {
    "name": "FC Uskana Olten",
    "sfvClubNumber": "13069",
    "sourceRegionalAssociation": "Solothurner Fussballverband",
    "sourceAssociationCode": "SOFV",
    "regionalAssociation": "SOFV",
    "clubUrl": "https://www.sofv.ch/desktopdefault.aspx/tabid-1187/v-1352995/"
  },
  {
    "name": "FC Wangen a. A.",
    "sfvClubNumber": "13838",
    "sourceRegionalAssociation": "Solothurner Fussballverband",
    "sourceAssociationCode": "SOFV",
    "regionalAssociation": "SOFV",
    "clubUrl": "https://www.sofv.ch/desktopdefault.aspx/tabid-1187/v-1878/"
  },
  {
    "name": "FC Wangen b.O.",
    "sfvClubNumber": "13039",
    "sourceRegionalAssociation": "Solothurner Fussballverband",
    "sourceAssociationCode": "SOFV",
    "regionalAssociation": "SOFV",
    "clubUrl": "https://www.sofv.ch/desktopdefault.aspx/tabid-1187/v-1854/"
  },
  {
    "name": "FC Welschenrohr",
    "sfvClubNumber": "13040",
    "sourceRegionalAssociation": "Solothurner Fussballverband",
    "sourceAssociationCode": "SOFV",
    "regionalAssociation": "SOFV",
    "clubUrl": "https://www.sofv.ch/desktopdefault.aspx/tabid-1187/v-1855/"
  },
  {
    "name": "FC Wiedlisbach",
    "sfvClubNumber": "13841",
    "sourceRegionalAssociation": "Solothurner Fussballverband",
    "sourceAssociationCode": "SOFV",
    "regionalAssociation": "SOFV",
    "clubUrl": "https://www.sofv.ch/desktopdefault.aspx/tabid-1187/v-1879/"
  },
  {
    "name": "FC Winznau",
    "sfvClubNumber": "13045",
    "sourceRegionalAssociation": "Solothurner Fussballverband",
    "sourceAssociationCode": "SOFV",
    "regionalAssociation": "SOFV",
    "clubUrl": "https://www.sofv.ch/desktopdefault.aspx/tabid-1187/v-1859/"
  },
  {
    "name": "FC Wolfwil",
    "sfvClubNumber": "13042",
    "sourceRegionalAssociation": "Solothurner Fussballverband",
    "sourceAssociationCode": "SOFV",
    "regionalAssociation": "SOFV",
    "clubUrl": "https://www.sofv.ch/desktopdefault.aspx/tabid-1187/v-1856/"
  },
  {
    "name": "FC Zuchwil",
    "sfvClubNumber": "13043",
    "sourceRegionalAssociation": "Solothurner Fussballverband",
    "sourceAssociationCode": "SOFV",
    "regionalAssociation": "SOFV",
    "clubUrl": "https://www.sofv.ch/desktopdefault.aspx/tabid-1187/v-1857/"
  },
  {
    "name": "GS Italgrenchen",
    "sfvClubNumber": "13046",
    "sourceRegionalAssociation": "Solothurner Fussballverband",
    "sourceAssociationCode": "SOFV",
    "regionalAssociation": "SOFV",
    "clubUrl": "https://www.sofv.ch/desktopdefault.aspx/tabid-1187/v-1860/"
  },
  {
    "name": "Haltener Sportverein",
    "sfvClubNumber": "13019",
    "sourceRegionalAssociation": "Solothurner Fussballverband",
    "sourceAssociationCode": "SOFV",
    "regionalAssociation": "SOFV",
    "clubUrl": "https://www.sofv.ch/desktopdefault.aspx/tabid-1187/v-1836/"
  },
  {
    "name": "HNK Croatia",
    "sfvClubNumber": "13062",
    "sourceRegionalAssociation": "Solothurner Fussballverband",
    "sourceAssociationCode": "SOFV",
    "regionalAssociation": "SOFV",
    "clubUrl": "https://www.sofv.ch/desktopdefault.aspx/tabid-1187/v-1874/"
  },
  {
    "name": "Kurdischer FC Solothurn",
    "sfvClubNumber": "13056",
    "sourceRegionalAssociation": "Solothurner Fussballverband",
    "sourceAssociationCode": "SOFV",
    "regionalAssociation": "SOFV",
    "clubUrl": "https://www.sofv.ch/desktopdefault.aspx/tabid-1187/v-1868/"
  },
  {
    "name": "SC Blustavia",
    "sfvClubNumber": "13031",
    "sourceRegionalAssociation": "Solothurner Fussballverband",
    "sourceAssociationCode": "SOFV",
    "regionalAssociation": "SOFV",
    "clubUrl": "https://www.sofv.ch/desktopdefault.aspx/tabid-1187/v-1847/"
  },
  {
    "name": "SC Derendingen",
    "sfvClubNumber": "13005",
    "sourceRegionalAssociation": "Solothurner Fussballverband",
    "sourceAssociationCode": "SOFV",
    "regionalAssociation": "SOFV",
    "clubUrl": "https://www.sofv.ch/desktopdefault.aspx/tabid-1187/v-1822/"
  },
  {
    "name": "SC Flumenthal",
    "sfvClubNumber": "13008",
    "sourceRegionalAssociation": "Solothurner Fussballverband",
    "sourceAssociationCode": "SOFV",
    "regionalAssociation": "SOFV",
    "clubUrl": "https://www.sofv.ch/desktopdefault.aspx/tabid-1187/v-1825/"
  },
  {
    "name": "SC Fulenbach",
    "sfvClubNumber": "13009",
    "sourceRegionalAssociation": "Solothurner Fussballverband",
    "sourceAssociationCode": "SOFV",
    "regionalAssociation": "SOFV",
    "clubUrl": "https://www.sofv.ch/desktopdefault.aspx/tabid-1187/v-1826/"
  },
  {
    "name": "Solothurner Fussballverband",
    "sfvClubNumber": "13000",
    "sourceRegionalAssociation": "Solothurner Fussballverband",
    "sourceAssociationCode": "SOFV",
    "regionalAssociation": "SOFV",
    "clubUrl": "https://www.sofv.ch/desktopdefault.aspx/tabid-1187/v-563197/"
  },
  {
    "name": "SV Alpha",
    "sfvClubNumber": "13070",
    "sourceRegionalAssociation": "Solothurner Fussballverband",
    "sourceAssociationCode": "SOFV",
    "regionalAssociation": "SOFV",
    "clubUrl": "https://www.sofv.ch/desktopdefault.aspx/tabid-1187/v-1455702/"
  },
  {
    "name": "Türkischer FC Olten",
    "sfvClubNumber": "13037",
    "sourceRegionalAssociation": "Solothurner Fussballverband",
    "sourceAssociationCode": "SOFV",
    "regionalAssociation": "SOFV",
    "clubUrl": "https://www.sofv.ch/desktopdefault.aspx/tabid-1187/v-1852/"
  },
  {
    "name": "Türkischer SC Solothurn",
    "sfvClubNumber": "13059",
    "sourceRegionalAssociation": "Solothurner Fussballverband",
    "sourceAssociationCode": "SOFV",
    "regionalAssociation": "SOFV",
    "clubUrl": "https://www.sofv.ch/desktopdefault.aspx/tabid-1187/v-1871/"
  },
  {
    "name": "US Oltenese",
    "sfvClubNumber": "13050",
    "sourceRegionalAssociation": "Solothurner Fussballverband",
    "sourceAssociationCode": "SOFV",
    "regionalAssociation": "SOFV",
    "clubUrl": "https://www.sofv.ch/desktopdefault.aspx/tabid-1187/v-1863/"
  },
  {
    "name": "Association valaisanne de football",
    "sfvClubNumber": "8000",
    "sourceRegionalAssociation": "Walliser Fussballverband",
    "sourceAssociationCode": "WFV",
    "regionalAssociation": "AVF",
    "clubUrl": "https://www.avf-wfv.ch/desktopdefault.aspx/tabid-1247/v-606098/"
  },
  {
    "name": "FC Agarn Turtmann",
    "sfvClubNumber": "8057",
    "sourceRegionalAssociation": "Walliser Fussballverband",
    "sourceAssociationCode": "WFV",
    "regionalAssociation": "AVF",
    "clubUrl": "https://www.avf-wfv.ch/desktopdefault.aspx/tabid-1247/v-1017/"
  },
  {
    "name": "FC Anniviers",
    "sfvClubNumber": "8068",
    "sourceRegionalAssociation": "Walliser Fussballverband",
    "sourceAssociationCode": "WFV",
    "regionalAssociation": "AVF",
    "clubUrl": "https://www.avf-wfv.ch/desktopdefault.aspx/tabid-1247/v-1027/"
  },
  {
    "name": "FC Aproz",
    "sfvClubNumber": "8063",
    "sourceRegionalAssociation": "Walliser Fussballverband",
    "sourceAssociationCode": "WFV",
    "regionalAssociation": "AVF",
    "clubUrl": "https://www.avf-wfv.ch/desktopdefault.aspx/tabid-1247/v-1022/"
  },
  {
    "name": "FC Ardon",
    "sfvClubNumber": "8001",
    "sourceRegionalAssociation": "Walliser Fussballverband",
    "sourceAssociationCode": "WFV",
    "regionalAssociation": "AVF",
    "clubUrl": "https://www.avf-wfv.ch/desktopdefault.aspx/tabid-1247/v-961/"
  },
  {
    "name": "FC Bagnes",
    "sfvClubNumber": "8003",
    "sourceRegionalAssociation": "Walliser Fussballverband",
    "sourceAssociationCode": "WFV",
    "regionalAssociation": "AVF",
    "clubUrl": "https://www.avf-wfv.ch/desktopdefault.aspx/tabid-1247/v-963/"
  },
  {
    "name": "FC Bramois",
    "sfvClubNumber": "8004",
    "sourceRegionalAssociation": "Walliser Fussballverband",
    "sourceAssociationCode": "WFV",
    "regionalAssociation": "AVF",
    "clubUrl": "https://www.avf-wfv.ch/desktopdefault.aspx/tabid-1247/v-964/"
  },
  {
    "name": "FC Brig-Glis",
    "sfvClubNumber": "8005",
    "sourceRegionalAssociation": "Walliser Fussballverband",
    "sourceAssociationCode": "WFV",
    "regionalAssociation": "AVF",
    "clubUrl": "https://www.avf-wfv.ch/desktopdefault.aspx/tabid-1247/v-965/"
  },
  {
    "name": "FC Chalais",
    "sfvClubNumber": "8051",
    "sourceRegionalAssociation": "Walliser Fussballverband",
    "sourceAssociationCode": "WFV",
    "regionalAssociation": "AVF",
    "clubUrl": "https://www.avf-wfv.ch/desktopdefault.aspx/tabid-1247/v-1011/"
  },
  {
    "name": "FC Chamoson",
    "sfvClubNumber": "8006",
    "sourceRegionalAssociation": "Walliser Fussballverband",
    "sourceAssociationCode": "WFV",
    "regionalAssociation": "AVF",
    "clubUrl": "https://www.avf-wfv.ch/desktopdefault.aspx/tabid-1247/v-966/"
  },
  {
    "name": "FC Chermignon",
    "sfvClubNumber": "8009",
    "sourceRegionalAssociation": "Walliser Fussballverband",
    "sourceAssociationCode": "WFV",
    "regionalAssociation": "AVF",
    "clubUrl": "https://www.avf-wfv.ch/desktopdefault.aspx/tabid-1247/v-969/"
  },
  {
    "name": "FC Chippis",
    "sfvClubNumber": "8008",
    "sourceRegionalAssociation": "Walliser Fussballverband",
    "sourceAssociationCode": "WFV",
    "regionalAssociation": "AVF",
    "clubUrl": "https://www.avf-wfv.ch/desktopdefault.aspx/tabid-1247/v-968/"
  },
  {
    "name": "FC Châteauneuf",
    "sfvClubNumber": "8007",
    "sourceRegionalAssociation": "Walliser Fussballverband",
    "sourceAssociationCode": "WFV",
    "regionalAssociation": "AVF",
    "clubUrl": "https://www.avf-wfv.ch/desktopdefault.aspx/tabid-1247/v-967/"
  },
  {
    "name": "FC Conthey",
    "sfvClubNumber": "8010",
    "sourceRegionalAssociation": "Walliser Fussballverband",
    "sourceAssociationCode": "WFV",
    "regionalAssociation": "AVF",
    "clubUrl": "https://www.avf-wfv.ch/desktopdefault.aspx/tabid-1247/v-970/"
  },
  {
    "name": "FC Crans-Montana",
    "sfvClubNumber": "8022",
    "sourceRegionalAssociation": "Walliser Fussballverband",
    "sourceAssociationCode": "WFV",
    "regionalAssociation": "AVF",
    "clubUrl": "https://www.avf-wfv.ch/desktopdefault.aspx/tabid-1247/v-982/"
  },
  {
    "name": "FC Erde",
    "sfvClubNumber": "8011",
    "sourceRegionalAssociation": "Walliser Fussballverband",
    "sourceAssociationCode": "WFV",
    "regionalAssociation": "AVF",
    "clubUrl": "https://www.avf-wfv.ch/desktopdefault.aspx/tabid-1247/v-971/"
  },
  {
    "name": "FC Evionnaz-Collonges",
    "sfvClubNumber": "8012",
    "sourceRegionalAssociation": "Walliser Fussballverband",
    "sourceAssociationCode": "WFV",
    "regionalAssociation": "AVF",
    "clubUrl": "https://www.avf-wfv.ch/desktopdefault.aspx/tabid-1247/v-972/"
  },
  {
    "name": "FC Evolène",
    "sfvClubNumber": "8013",
    "sourceRegionalAssociation": "Walliser Fussballverband",
    "sourceAssociationCode": "WFV",
    "regionalAssociation": "AVF",
    "clubUrl": "https://www.avf-wfv.ch/desktopdefault.aspx/tabid-1247/v-973/"
  },
  {
    "name": "FC Fully",
    "sfvClubNumber": "8014",
    "sourceRegionalAssociation": "Walliser Fussballverband",
    "sourceAssociationCode": "WFV",
    "regionalAssociation": "AVF",
    "clubUrl": "https://www.avf-wfv.ch/desktopdefault.aspx/tabid-1247/v-974/"
  },
  {
    "name": "FC Granges",
    "sfvClubNumber": "8015",
    "sourceRegionalAssociation": "Walliser Fussballverband",
    "sourceAssociationCode": "WFV",
    "regionalAssociation": "AVF",
    "clubUrl": "https://www.avf-wfv.ch/desktopdefault.aspx/tabid-1247/v-975/"
  },
  {
    "name": "FC Grimisuat",
    "sfvClubNumber": "8016",
    "sourceRegionalAssociation": "Walliser Fussballverband",
    "sourceAssociationCode": "WFV",
    "regionalAssociation": "AVF",
    "clubUrl": "https://www.avf-wfv.ch/desktopdefault.aspx/tabid-1247/v-976/"
  },
  {
    "name": "FC Grône",
    "sfvClubNumber": "8017",
    "sourceRegionalAssociation": "Walliser Fussballverband",
    "sourceAssociationCode": "WFV",
    "regionalAssociation": "AVF",
    "clubUrl": "https://www.avf-wfv.ch/desktopdefault.aspx/tabid-1247/v-977/"
  },
  {
    "name": "FC Isérables",
    "sfvClubNumber": "8058",
    "sourceRegionalAssociation": "Walliser Fussballverband",
    "sourceAssociationCode": "WFV",
    "regionalAssociation": "AVF",
    "clubUrl": "https://www.avf-wfv.ch/desktopdefault.aspx/tabid-1247/v-1018/"
  },
  {
    "name": "FC La Combe",
    "sfvClubNumber": "8059",
    "sourceRegionalAssociation": "Walliser Fussballverband",
    "sourceAssociationCode": "WFV",
    "regionalAssociation": "AVF",
    "clubUrl": "https://www.avf-wfv.ch/desktopdefault.aspx/tabid-1247/v-1019/"
  },
  {
    "name": "FC Lens",
    "sfvClubNumber": "8019",
    "sourceRegionalAssociation": "Walliser Fussballverband",
    "sourceAssociationCode": "WFV",
    "regionalAssociation": "AVF",
    "clubUrl": "https://www.avf-wfv.ch/desktopdefault.aspx/tabid-1247/v-979/"
  },
  {
    "name": "FC Leuk-Susten",
    "sfvClubNumber": "8067",
    "sourceRegionalAssociation": "Walliser Fussballverband",
    "sourceAssociationCode": "WFV",
    "regionalAssociation": "AVF",
    "clubUrl": "https://www.avf-wfv.ch/desktopdefault.aspx/tabid-1247/v-1026/"
  },
  {
    "name": "FC Leukerbad",
    "sfvClubNumber": "8071",
    "sourceRegionalAssociation": "Walliser Fussballverband",
    "sourceAssociationCode": "WFV",
    "regionalAssociation": "AVF",
    "clubUrl": "https://www.avf-wfv.ch/desktopdefault.aspx/tabid-1247/v-1030/"
  },
  {
    "name": "FC Leytron",
    "sfvClubNumber": "8020",
    "sourceRegionalAssociation": "Walliser Fussballverband",
    "sourceAssociationCode": "WFV",
    "regionalAssociation": "AVF",
    "clubUrl": "https://www.avf-wfv.ch/desktopdefault.aspx/tabid-1247/v-980/"
  },
  {
    "name": "FC Liddes",
    "sfvClubNumber": "8061",
    "sourceRegionalAssociation": "Walliser Fussballverband",
    "sourceAssociationCode": "WFV",
    "regionalAssociation": "AVF",
    "clubUrl": "https://www.avf-wfv.ch/desktopdefault.aspx/tabid-1247/v-1884/"
  },
  {
    "name": "FC Martigny-Sports",
    "sfvClubNumber": "8021",
    "sourceRegionalAssociation": "Walliser Fussballverband",
    "sourceAssociationCode": "WFV",
    "regionalAssociation": "AVF",
    "clubUrl": "https://www.al-la.ch/desktopdefault.aspx/tabid-1221/v-981/"
  },
  {
    "name": "FC Massongex",
    "sfvClubNumber": "8052",
    "sourceRegionalAssociation": "Walliser Fussballverband",
    "sourceAssociationCode": "WFV",
    "regionalAssociation": "AVF",
    "clubUrl": "https://www.avf-wfv.ch/desktopdefault.aspx/tabid-1247/v-1012/"
  },
  {
    "name": "FC Miège",
    "sfvClubNumber": "8069",
    "sourceRegionalAssociation": "Walliser Fussballverband",
    "sourceAssociationCode": "WFV",
    "regionalAssociation": "AVF",
    "clubUrl": "https://www.avf-wfv.ch/desktopdefault.aspx/tabid-1247/v-1028/"
  },
  {
    "name": "FC Monthey",
    "sfvClubNumber": "8023",
    "sourceRegionalAssociation": "Walliser Fussballverband",
    "sourceAssociationCode": "WFV",
    "regionalAssociation": "AVF",
    "clubUrl": "https://www.el-pl.ch/desktopdefault.aspx/tabid-1212/v-983/"
  },
  {
    "name": "FC Naters",
    "sfvClubNumber": "8025",
    "sourceRegionalAssociation": "Walliser Fussballverband",
    "sourceAssociationCode": "WFV",
    "regionalAssociation": "AVF",
    "clubUrl": "https://www.el-pl.ch/desktopdefault.aspx/tabid-1212/v-985/"
  },
  {
    "name": "FC Noble-Contrée",
    "sfvClubNumber": "8066",
    "sourceRegionalAssociation": "Walliser Fussballverband",
    "sourceAssociationCode": "WFV",
    "regionalAssociation": "AVF",
    "clubUrl": "https://www.avf-wfv.ch/desktopdefault.aspx/tabid-1247/v-1025/"
  },
  {
    "name": "FC Orsières",
    "sfvClubNumber": "8027",
    "sourceRegionalAssociation": "Walliser Fussballverband",
    "sourceAssociationCode": "WFV",
    "regionalAssociation": "AVF",
    "clubUrl": "https://www.avf-wfv.ch/desktopdefault.aspx/tabid-1247/v-987/"
  },
  {
    "name": "FC Printse-Nendaz",
    "sfvClubNumber": "8073",
    "sourceRegionalAssociation": "Walliser Fussballverband",
    "sourceAssociationCode": "WFV",
    "regionalAssociation": "AVF",
    "clubUrl": "https://www.avf-wfv.ch/desktopdefault.aspx/tabid-1247/v-1006753/"
  },
  {
    "name": "FC Raron",
    "sfvClubNumber": "8029",
    "sourceRegionalAssociation": "Walliser Fussballverband",
    "sourceAssociationCode": "WFV",
    "regionalAssociation": "AVF",
    "clubUrl": "https://www.avf-wfv.ch/desktopdefault.aspx/tabid-1247/v-989/"
  },
  {
    "name": "FC Region Goms",
    "sfvClubNumber": "8074",
    "sourceRegionalAssociation": "Walliser Fussballverband",
    "sourceAssociationCode": "WFV",
    "regionalAssociation": "AVF",
    "clubUrl": "https://www.avf-wfv.ch/desktopdefault.aspx/tabid-1247/v-1420107/"
  },
  {
    "name": "FC Riddes",
    "sfvClubNumber": "8030",
    "sourceRegionalAssociation": "Walliser Fussballverband",
    "sourceAssociationCode": "WFV",
    "regionalAssociation": "AVF",
    "clubUrl": "https://www.avf-wfv.ch/desktopdefault.aspx/tabid-1247/v-990/"
  },
  {
    "name": "FC Saas Fee",
    "sfvClubNumber": "8070",
    "sourceRegionalAssociation": "Walliser Fussballverband",
    "sourceAssociationCode": "WFV",
    "regionalAssociation": "AVF",
    "clubUrl": "https://www.avf-wfv.ch/desktopdefault.aspx/tabid-1247/v-1029/"
  },
  {
    "name": "FC Saillon",
    "sfvClubNumber": "8035",
    "sourceRegionalAssociation": "Walliser Fussballverband",
    "sourceAssociationCode": "WFV",
    "regionalAssociation": "AVF",
    "clubUrl": "https://www.avf-wfv.ch/desktopdefault.aspx/tabid-1247/v-995/"
  },
  {
    "name": "FC Saint-Léonard",
    "sfvClubNumber": "8032",
    "sourceRegionalAssociation": "Walliser Fussballverband",
    "sourceAssociationCode": "WFV",
    "regionalAssociation": "AVF",
    "clubUrl": "https://www.avf-wfv.ch/desktopdefault.aspx/tabid-1247/v-992/"
  },
  {
    "name": "FC Saint-Maurice",
    "sfvClubNumber": "8033",
    "sourceRegionalAssociation": "Walliser Fussballverband",
    "sourceAssociationCode": "WFV",
    "regionalAssociation": "AVF",
    "clubUrl": "https://www.avf-wfv.ch/desktopdefault.aspx/tabid-1247/v-993/"
  },
  {
    "name": "FC Salgesch",
    "sfvClubNumber": "8036",
    "sourceRegionalAssociation": "Walliser Fussballverband",
    "sourceAssociationCode": "WFV",
    "regionalAssociation": "AVF",
    "clubUrl": "https://www.avf-wfv.ch/desktopdefault.aspx/tabid-1247/v-996/"
  },
  {
    "name": "FC Savièse",
    "sfvClubNumber": "8037",
    "sourceRegionalAssociation": "Walliser Fussballverband",
    "sourceAssociationCode": "WFV",
    "regionalAssociation": "AVF",
    "clubUrl": "https://www.al-la.ch/desktopdefault.aspx/tabid-1221/v-997/"
  },
  {
    "name": "FC Saxon Sports",
    "sfvClubNumber": "8038",
    "sourceRegionalAssociation": "Walliser Fussballverband",
    "sourceAssociationCode": "WFV",
    "regionalAssociation": "AVF",
    "clubUrl": "https://www.avf-wfv.ch/desktopdefault.aspx/tabid-1247/v-998/"
  },
  {
    "name": "FC Sierre",
    "sfvClubNumber": "8039",
    "sourceRegionalAssociation": "Walliser Fussballverband",
    "sourceAssociationCode": "WFV",
    "regionalAssociation": "AVF",
    "clubUrl": "https://www.al-la.ch/desktopdefault.aspx/tabid-1221/v-999/"
  },
  {
    "name": "FC Sion",
    "sfvClubNumber": "8040",
    "sourceRegionalAssociation": "Walliser Fussballverband",
    "sourceAssociationCode": "WFV",
    "regionalAssociation": "AVF",
    "clubUrl": "https://www.avf-wfv.ch/desktopdefault.aspx/tabid-1247/v-1000/"
  },
  {
    "name": "FC Sion Féminin",
    "sfvClubNumber": "8075",
    "sourceRegionalAssociation": "Walliser Fussballverband",
    "sourceAssociationCode": "WFV",
    "regionalAssociation": "AVF",
    "clubUrl": "https://www.avf-wfv.ch/desktopdefault.aspx/tabid-1247/v-1639185/"
  },
  {
    "name": "FC St. Niklaus",
    "sfvClubNumber": "8034",
    "sourceRegionalAssociation": "Walliser Fussballverband",
    "sourceAssociationCode": "WFV",
    "regionalAssociation": "AVF",
    "clubUrl": "https://www.avf-wfv.ch/desktopdefault.aspx/tabid-1247/v-994/"
  },
  {
    "name": "FC Stalden",
    "sfvClubNumber": "8072",
    "sourceRegionalAssociation": "Walliser Fussballverband",
    "sourceAssociationCode": "WFV",
    "regionalAssociation": "AVF",
    "clubUrl": "https://www.avf-wfv.ch/desktopdefault.aspx/tabid-1247/v-1031/"
  },
  {
    "name": "FC Steg",
    "sfvClubNumber": "8041",
    "sourceRegionalAssociation": "Walliser Fussballverband",
    "sourceAssociationCode": "WFV",
    "regionalAssociation": "AVF",
    "clubUrl": "https://www.avf-wfv.ch/desktopdefault.aspx/tabid-1247/v-1001/"
  },
  {
    "name": "FC Termen/Ried-Brig",
    "sfvClubNumber": "8065",
    "sourceRegionalAssociation": "Walliser Fussballverband",
    "sourceAssociationCode": "WFV",
    "regionalAssociation": "AVF",
    "clubUrl": "https://www.avf-wfv.ch/desktopdefault.aspx/tabid-1247/v-1024/"
  },
  {
    "name": "FC Troistorrents",
    "sfvClubNumber": "8042",
    "sourceRegionalAssociation": "Walliser Fussballverband",
    "sourceAssociationCode": "WFV",
    "regionalAssociation": "AVF",
    "clubUrl": "https://www.avf-wfv.ch/desktopdefault.aspx/tabid-1247/v-1002/"
  },
  {
    "name": "FC US Hérens",
    "sfvClubNumber": "8046",
    "sourceRegionalAssociation": "Walliser Fussballverband",
    "sourceAssociationCode": "WFV",
    "regionalAssociation": "AVF",
    "clubUrl": "https://www.avf-wfv.ch/desktopdefault.aspx/tabid-1247/v-1006/"
  },
  {
    "name": "FC Varen",
    "sfvClubNumber": "8043",
    "sourceRegionalAssociation": "Walliser Fussballverband",
    "sourceAssociationCode": "WFV",
    "regionalAssociation": "AVF",
    "clubUrl": "https://www.avf-wfv.ch/desktopdefault.aspx/tabid-1247/v-1003/"
  },
  {
    "name": "FC Vernayaz",
    "sfvClubNumber": "8044",
    "sourceRegionalAssociation": "Walliser Fussballverband",
    "sourceAssociationCode": "WFV",
    "regionalAssociation": "AVF",
    "clubUrl": "https://www.avf-wfv.ch/desktopdefault.aspx/tabid-1247/v-1004/"
  },
  {
    "name": "FC Vionnaz",
    "sfvClubNumber": "8047",
    "sourceRegionalAssociation": "Walliser Fussballverband",
    "sourceAssociationCode": "WFV",
    "regionalAssociation": "AVF",
    "clubUrl": "https://www.avf-wfv.ch/desktopdefault.aspx/tabid-1247/v-1007/"
  },
  {
    "name": "FC Visp",
    "sfvClubNumber": "8048",
    "sourceRegionalAssociation": "Walliser Fussballverband",
    "sourceAssociationCode": "WFV",
    "regionalAssociation": "AVF",
    "clubUrl": "https://www.avf-wfv.ch/desktopdefault.aspx/tabid-1247/v-1008/"
  },
  {
    "name": "FC Vollèges",
    "sfvClubNumber": "8049",
    "sourceRegionalAssociation": "Walliser Fussballverband",
    "sourceAssociationCode": "WFV",
    "regionalAssociation": "AVF",
    "clubUrl": "https://www.avf-wfv.ch/desktopdefault.aspx/tabid-1247/v-1009/"
  },
  {
    "name": "FC Vouvry",
    "sfvClubNumber": "8050",
    "sourceRegionalAssociation": "Walliser Fussballverband",
    "sourceAssociationCode": "WFV",
    "regionalAssociation": "AVF",
    "clubUrl": "https://www.avf-wfv.ch/desktopdefault.aspx/tabid-1247/v-1010/"
  },
  {
    "name": "FC Vétroz",
    "sfvClubNumber": "8045",
    "sourceRegionalAssociation": "Walliser Fussballverband",
    "sourceAssociationCode": "WFV",
    "regionalAssociation": "AVF",
    "clubUrl": "https://www.avf-wfv.ch/desktopdefault.aspx/tabid-1247/v-1005/"
  },
  {
    "name": "Olympique des Alpes SA",
    "sfvClubNumber": "8700",
    "sourceRegionalAssociation": "Walliser Fussballverband",
    "sourceAssociationCode": "WFV",
    "regionalAssociation": "AVF",
    "clubUrl": "https://www.avf-wfv.ch/desktopdefault.aspx/tabid-1247/v-777833/"
  },
  {
    "name": "SC Lalden",
    "sfvClubNumber": "8018",
    "sourceRegionalAssociation": "Walliser Fussballverband",
    "sourceAssociationCode": "WFV",
    "regionalAssociation": "AVF",
    "clubUrl": "https://www.avf-wfv.ch/desktopdefault.aspx/tabid-1247/v-978/"
  },
  {
    "name": "US Ayent-Arbaz",
    "sfvClubNumber": "8002",
    "sourceRegionalAssociation": "Walliser Fussballverband",
    "sourceAssociationCode": "WFV",
    "regionalAssociation": "AVF",
    "clubUrl": "https://www.avf-wfv.ch/desktopdefault.aspx/tabid-1247/v-962/"
  },
  {
    "name": "US Collombey-Muraz",
    "sfvClubNumber": "8024",
    "sourceRegionalAssociation": "Walliser Fussballverband",
    "sourceAssociationCode": "WFV",
    "regionalAssociation": "AVF",
    "clubUrl": "https://www.avf-wfv.ch/desktopdefault.aspx/tabid-1247/v-984/"
  },
  {
    "name": "US Espérance Saint-Gingolph",
    "sfvClubNumber": "8031",
    "sourceRegionalAssociation": "Walliser Fussballverband",
    "sourceAssociationCode": "WFV",
    "regionalAssociation": "AVF",
    "clubUrl": "https://www.avf-wfv.ch/desktopdefault.aspx/tabid-1247/v-991/"
  },
  {
    "name": "US Port-Valais",
    "sfvClubNumber": "8028",
    "sourceRegionalAssociation": "Walliser Fussballverband",
    "sourceAssociationCode": "WFV",
    "regionalAssociation": "AVF",
    "clubUrl": "https://www.avf-wfv.ch/desktopdefault.aspx/tabid-1247/v-988/"
  }
]`;

export const SWISS_CLUBS = JSON.parse(clubDataJson) as SwissClub[];
