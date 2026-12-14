# The countries whose flags create_flag() can draw: ISO 3166-1 alpha-2 code,
# alpha-3 code, name, and other names it accepts (separated by ";"). The
# drawings live in inst/d3/scatterplot/flagdata.js, keyed by the alpha-2 code
# (XK for Kosovo, which has no ISO code). Kept ASCII: names with accents are
# rebuilt in flag_table() with \u escapes.
flag_country_lines <- "
AF|AFG|Afghanistan|
AL|ALB|Albania|
DZ|DZA|Algeria|
AD|AND|Andorra|
AO|AGO|Angola|
AG|ATG|Antigua and Barbuda|antigua
AR|ARG|Argentina|
AM|ARM|Armenia|
AU|AUS|Australia|
AT|AUT|Austria|
AZ|AZE|Azerbaijan|
BS|BHS|Bahamas|the bahamas
BH|BHR|Bahrain|
BD|BGD|Bangladesh|
BB|BRB|Barbados|
BY|BLR|Belarus|
BE|BEL|Belgium|
BZ|BLZ|Belize|
BJ|BEN|Benin|
BT|BTN|Bhutan|
BO|BOL|Bolivia|plurinational state of bolivia
BA|BIH|Bosnia and Herzegovina|bosnia;bosnia herzegovina
BW|BWA|Botswana|
BR|BRA|Brazil|brasil
BN|BRN|Brunei|brunei darussalam
BG|BGR|Bulgaria|
BF|BFA|Burkina Faso|
BI|BDI|Burundi|
CV|CPV|Cabo Verde|cape verde
KH|KHM|Cambodia|
CM|CMR|Cameroon|
CA|CAN|Canada|
CF|CAF|Central African Republic|car
TD|TCD|Chad|
CL|CHL|Chile|
CN|CHN|China|people s republic of china;prc
CO|COL|Colombia|
KM|COM|Comoros|
CG|COG|Congo|republic of the congo;congo brazzaville
CD|COD|Democratic Republic of the Congo|dr congo;drc;congo kinshasa
CR|CRI|Costa Rica|
CI|CIV|Cote d'Ivoire|ivory coast
HR|HRV|Croatia|
CU|CUB|Cuba|
CY|CYP|Cyprus|
CZ|CZE|Czechia|czech republic
DK|DNK|Denmark|
DJ|DJI|Djibouti|
DM|DMA|Dominica|
DO|DOM|Dominican Republic|
EC|ECU|Ecuador|
EG|EGY|Egypt|
SV|SLV|El Salvador|
GQ|GNQ|Equatorial Guinea|
ER|ERI|Eritrea|
EE|EST|Estonia|
SZ|SWZ|Eswatini|swaziland
ET|ETH|Ethiopia|
FJ|FJI|Fiji|
FI|FIN|Finland|
FR|FRA|France|
GA|GAB|Gabon|
GM|GMB|Gambia|the gambia
GE|GEO|Georgia|
DE|DEU|Germany|deutschland
GH|GHA|Ghana|
GR|GRC|Greece|hellas
GD|GRD|Grenada|
GT|GTM|Guatemala|
GN|GIN|Guinea|
GW|GNB|Guinea-Bissau|
GY|GUY|Guyana|
HT|HTI|Haiti|
HN|HND|Honduras|
HU|HUN|Hungary|
IS|ISL|Iceland|
IN|IND|India|
ID|IDN|Indonesia|
IR|IRN|Iran|islamic republic of iran
IQ|IRQ|Iraq|
IE|IRL|Ireland|
IT|ITA|Italy|
JM|JAM|Jamaica|
JP|JPN|Japan|
JO|JOR|Jordan|
KZ|KAZ|Kazakhstan|
KE|KEN|Kenya|
KI|KIR|Kiribati|
XK|XKX|Kosovo|
KW|KWT|Kuwait|
KG|KGZ|Kyrgyzstan|kyrgyz republic
LA|LAO|Laos|lao people s democratic republic;lao pdr
LV|LVA|Latvia|
LB|LBN|Lebanon|
LS|LSO|Lesotho|
LR|LBR|Liberia|
LY|LBY|Libya|
LI|LIE|Liechtenstein|
LT|LTU|Lithuania|
LU|LUX|Luxembourg|
MG|MDG|Madagascar|
MW|MWI|Malawi|
MY|MYS|Malaysia|
MV|MDV|Maldives|
ML|MLI|Mali|
MT|MLT|Malta|
MH|MHL|Marshall Islands|
MR|MRT|Mauritania|
MU|MUS|Mauritius|
MX|MEX|Mexico|
FM|FSM|Micronesia|federated states of micronesia
MD|MDA|Moldova|republic of moldova
MC|MCO|Monaco|
MN|MNG|Mongolia|
ME|MNE|Montenegro|
MA|MAR|Morocco|
MZ|MOZ|Mozambique|
MM|MMR|Myanmar|burma
NA|NAM|Namibia|
NR|NRU|Nauru|
NP|NPL|Nepal|
NL|NLD|Netherlands|holland
NZ|NZL|New Zealand|aotearoa
NI|NIC|Nicaragua|
NE|NER|Niger|
NG|NGA|Nigeria|
KP|PRK|North Korea|democratic people s republic of korea;dprk
MK|MKD|North Macedonia|macedonia
NO|NOR|Norway|
OM|OMN|Oman|
PK|PAK|Pakistan|
PW|PLW|Palau|
PS|PSE|Palestine|state of palestine
PA|PAN|Panama|
PG|PNG|Papua New Guinea|
PY|PRY|Paraguay|
PE|PER|Peru|
PH|PHL|Philippines|
PL|POL|Poland|
PT|PRT|Portugal|
QA|QAT|Qatar|
RO|ROU|Romania|
RU|RUS|Russia|russian federation
RW|RWA|Rwanda|
KN|KNA|Saint Kitts and Nevis|st kitts and nevis;saint kitts;st kitts
LC|LCA|Saint Lucia|st lucia
VC|VCT|Saint Vincent and the Grenadines|st vincent and the grenadines;saint vincent;st vincent
WS|WSM|Samoa|
SM|SMR|San Marino|
ST|STP|Sao Tome and Principe|sao tome
SA|SAU|Saudi Arabia|ksa
SN|SEN|Senegal|
RS|SRB|Serbia|
SC|SYC|Seychelles|
SL|SLE|Sierra Leone|
SG|SGP|Singapore|
SK|SVK|Slovakia|slovak republic
SI|SVN|Slovenia|
SB|SLB|Solomon Islands|
SO|SOM|Somalia|
ZA|ZAF|South Africa|rsa
KR|KOR|South Korea|republic of korea;korea
SS|SSD|South Sudan|
ES|ESP|Spain|espana
LK|LKA|Sri Lanka|
SD|SDN|Sudan|
SR|SUR|Suriname|surinam
SE|SWE|Sweden|
CH|CHE|Switzerland|swiss confederation
SY|SYR|Syria|syrian arab republic
TW|TWN|Taiwan|
TJ|TJK|Tajikistan|
TZ|TZA|Tanzania|united republic of tanzania
TH|THA|Thailand|
TL|TLS|Timor-Leste|east timor
TG|TGO|Togo|
TO|TON|Tonga|
TT|TTO|Trinidad and Tobago|trinidad
TN|TUN|Tunisia|
TR|TUR|Turkiye|turkey
TM|TKM|Turkmenistan|
TV|TUV|Tuvalu|
UG|UGA|Uganda|
UA|UKR|Ukraine|
AE|ARE|United Arab Emirates|uae;emirates
GB|GBR|United Kingdom|uk;great britain;britain;united kingdom of great britain and northern ireland
US|USA|United States|united states of america;america
UY|URY|Uruguay|
UZ|UZB|Uzbekistan|
VU|VUT|Vanuatu|
VA|VAT|Vatican City|holy see;vatican
VE|VEN|Venezuela|
VN|VNM|Vietnam|viet nam
YE|YEM|Yemen|
ZM|ZMB|Zambia|
ZW|ZWE|Zimbabwe|
"

# Names, codes and accepted spellings that create_flag() refuses.
flag_unavailable <- c("israel", "il", "isr", "state of israel")

# Lower case, accents removed, "&" read as "and", punctuation as spaces.
# @noRd
flag_key <- function(x) {
  x <- tolower(enc2utf8(as.character(x)))
  x <- chartr(
    "\u00e0\u00e1\u00e2\u00e3\u00e4\u00e5\u00e7\u00e8\u00e9\u00ea\u00eb\u00ec\u00ed\u00ee\u00ef\u00f1\u00f2\u00f3\u00f4\u00f5\u00f6\u00f9\u00fa\u00fb\u00fc\u00fd",
    "aaaaaaceeeeiiiinooooouuuuy",
    x
  )
  x <- gsub("&", " and ", x, fixed = TRUE)
  x <- gsub("[^a-z0-9]+", " ", x)
  x <- trimws(x)
  sub("^the ", "", x)
}

# @noRd
flag_table <- function() {
  lines <- strsplit(trimws(flag_country_lines), "\n", fixed = TRUE)[[1]]
  parts <- strsplit(lines, "|", fixed = TRUE)
  tab <- data.frame(
    iso2 = vapply(parts, `[`, "", 1),
    iso3 = vapply(parts, `[`, "", 2),
    name = vapply(parts, `[`, "", 3),
    stringsAsFactors = FALSE
  )
  aliases <- vapply(parts, function(p) if (length(p) >= 4) p[4] else "", "")
  pretty <- c(
    CI = "C\u00f4te d'Ivoire",
    ST = "S\u00e3o Tom\u00e9 and Pr\u00edncipe",
    TR = "T\u00fcrkiye"
  )
  keys <- lapply(seq_len(nrow(tab)), function(i) {
    al <- if (nzchar(aliases[i])) strsplit(aliases[i], ";", fixed = TRUE)[[1]] else character(0)
    unique(flag_key(c(tab$name[i], tab$iso2[i], tab$iso3[i], al)))
  })
  hit <- match(names(pretty), tab$iso2)
  tab$name[hit] <- unname(pretty)
  attr(tab, "keys") <- keys
  tab
}

#' List the countries whose flags create_flag() can draw
#'
#' @return A data frame with one row per country and the columns \code{name},
#'   \code{iso2} and \code{iso3} (ISO 3166-1 alpha-2 and alpha-3 codes; Kosovo,
#'   which has none, uses \code{"XK"} and \code{"XKX"}), sorted by name.
#'
#' @examples
#' flags <- flag_countries()
#' nrow(flags)
#' head(flags)
#'
#' @export
flag_countries <- function() {
  tab <- flag_table()
  attr(tab, "keys") <- NULL
  tab <- tab[order(flag_key(tab$name)), c("name", "iso2", "iso3")]
  rownames(tab) <- NULL
  tab
}

# Find the row of a country in flag_table() from a name or a code.
# @noRd
flag_lookup <- function(country_name) {
  if (!is.character(country_name) || length(country_name) != 1 || is.na(country_name) ||
      !nzchar(trimws(country_name))) {
    stop("'country_name' must be a single country name, such as \"algeria\"", call. = FALSE)
  }
  key <- flag_key(country_name)
  if (key %in% flag_unavailable) {
    stop("The flag of Israel is not available in ddplot.", call. = FALSE)
  }
  tab <- flag_table()
  found <- flag_match(key, tab)
  if (!is.null(found$row)) return(tab[found$row, ])
  stop("Unknown country \"", country_name, "\".", found$hint,
       " See flag_countries() for the list of countries.", call. = FALSE)
}

# Match a key against the "keys" of a table of flags: the row it belongs to or,
# failing that, a hint with the closest names.
# @noRd
flag_match <- function(key, tab) {
  keys <- attr(tab, "keys")
  row <- which(vapply(keys, function(k) key %in% k, logical(1)))
  if (length(row) == 1) return(list(row = row))

  all_keys <- unlist(keys)
  owner <- rep(seq_along(keys), lengths(keys))
  near <- unique(owner[agrep(key, all_keys, max.distance = 0.15)])
  if (length(near) == 0) near <- unique(owner[grepl(key, all_keys, fixed = TRUE)])
  hint <- if (length(near) > 0) {
    paste0(" Did you mean ", paste0("\"", flag_first(tab$name[near], 3), "\"", collapse = ", "), "?")
  } else ""
  list(row = NULL, hint = hint)
}

# @noRd
flag_first <- function(x, n) x[seq_len(min(length(x), n))]

#' Draw the flag of a country
#'
#' Draws the national flag of a country as an SVG graphic. By default the flag
#' waves gently in the wind, with light and shade on its folds, and unfurls
#' when it scrolls into view. It can also be drawn still, with a flagpole,
#' rounded corners or a border.
#'
#' The flags of 196 countries are available: the members of the United Nations,
#' its two observer states (the Holy See and Palestine), Kosovo and Taiwan.
#' The flag of Israel is not available. Use \code{flag_countries()} to list the
#' countries and their codes.
#'
#' Flags are drawn with their official proportions and colours. Simple
#' emblems (stars, crescents, suns, crosses, the maple leaf, the Union Flag,
#' the taegeuk...) are drawn faithfully, while detailed coats of arms and
#' seals (Mexico, Spain, Portugal, Ecuador...) are simplified.
#'
#' @section Interactions:
#' \itemize{
#'   \item Hover the flag: the wind picks up.
#'   \item Click the flag: a gust of wind.
#' }
#'
#' @section Shiny:
#' Inside Shiny, with \code{r2d3::d3Output("id")} and \code{r2d3::renderD3()},
#' clicking the flag sets \code{input$id_clicked} to a list with
#' \code{country}, \code{iso2} and \code{iso3}.
#'
#' @param country_name The country: its name in English (case, accents and
#'   punctuation are ignored, and common alternatives such as "usa", "uk",
#'   "ivory coast" or "turkey" are accepted) or its ISO 3166-1 alpha-2 or
#'   alpha-3 code (e.g. "DZ" or "DZA").
#' @param flag_width Optional. The width of the flag in pixels. By default the
#'   flag fills the space available (up to 640 pixels).
#' @param wave Logical. Make the flag wave in the wind. Defaults to TRUE.
#' @param wave_strength How strongly the flag waves: 1 is a breeze, 2 a strong
#'   wind, 0 no waving. Defaults to 1.
#' @param wave_speed The speed of the waves. Defaults to 1.
#' @param pole Logical. Hang the flag on a flagpole; when the flag comes into
#'   view it is raised to the top. Defaults to FALSE.
#' @param pole_color The colour of the flagpole. Defaults to "#8a8f98".
#' @param border_color Optional. The colour of a border around the flag.
#' @param border_width The width of the border, in pixels. Defaults to 1.
#' @param corner_radius The radius of the corners of the flag, in pixels.
#'   Defaults to 0.
#' @param shadow Logical. Draw a soft shadow under the flag. Defaults to TRUE.
#' @param show_title Logical. Write a caption below the flag. Defaults to
#'   TRUE.
#' @param title_text Optional. The caption. Defaults to the name of the
#'   country.
#' @param title_color The colour of the caption. Defaults to "#333".
#' @param title_font_size The font size of the caption, a number or a CSS size
#'   such as "16px". Defaults to 16.
#' @param font The font family. Defaults to "Verdana, Geneva, Tahoma,
#'   sans-serif".
#' @param animate Logical. Unfurl the flag (or raise it, with \code{pole =
#'   TRUE}) when it first comes into view. Defaults to TRUE.
#' @param bg_col The background colour. Defaults to "white".
#' @param width Optional. The width of the chart.
#' @param height Optional. The height of the chart.
#'
#' @return An r2d3 htmlwidget.
#'
#' @examples
#' create_flag("algeria")
#' create_flag("Japan", wave = FALSE, border_color = "#ccc")
#' create_flag("BR", pole = TRUE, wave_strength = 1.5)
#' create_flag("south korea", flag_width = 300, corner_radius = 8,
#'             title_text = "Republic of Korea")
#'
#' @export
create_flag <- function(
    country_name,
    flag_width = NULL,
    wave = TRUE,
    wave_strength = 1,
    wave_speed = 1,
    pole = FALSE,
    pole_color = "#8a8f98",
    border_color = NULL,
    border_width = 1,
    corner_radius = 0,
    shadow = TRUE,
    show_title = TRUE,
    title_text = NULL,
    title_color = "#333",
    title_font_size = 16,
    font = "Verdana, Geneva, Tahoma, sans-serif",
    animate = TRUE,
    bg_col = "white",
    width = NULL,
    height = NULL
) {
  if (missing(country_name)) {
    stop("'country_name' is missing: give a country, such as create_flag(\"algeria\")", call. = FALSE)
  }
  country <- flag_lookup(country_name)
  flag_widget(
    scripts = "flagdata.js",
    code = tolower(country$iso2),
    name = country$name,
    clicked = list(country = country$name, iso2 = country$iso2, iso3 = country$iso3),
    flag_width = flag_width,
    wave = wave,
    wave_strength = wave_strength,
    wave_speed = wave_speed,
    pole = pole,
    pole_color = pole_color,
    border_color = border_color,
    border_width = border_width,
    corner_radius = corner_radius,
    shadow = shadow,
    show_title = show_title,
    title_text = title_text,
    title_color = title_color,
    title_font_size = title_font_size,
    font = font,
    animate = animate,
    bg_col = bg_col,
    width = width,
    height = height
  )
}

# The widget behind create_flag() and create_bundesland_flag(). `scripts` are
# the files that define the drawing `code`, `name` is the default caption and
# `clicked` is what Shiny receives when the flag is clicked.
# @noRd
flag_widget <- function(scripts, code, name, clicked, flag_width, wave, wave_strength,
                        wave_speed, pole, pole_color, border_color, border_width,
                        corner_radius, shadow, show_title, title_text, title_color,
                        title_font_size, font, animate, bg_col, width, height) {
  font <- play_font(font)
  flag_number <- function(x, name, min = 0) {
    if (!is.numeric(x) || length(x) != 1 || is.na(x) || x < min) {
      stop("'", name, "' must be a number of at least ", min, call. = FALSE)
    }
    x
  }
  show_title <- play_flag(show_title, "show_title")
  if (!is.null(title_text) && (!is.character(title_text) || length(title_text) != 1)) {
    stop("'title_text' must be a single string", call. = FALSE)
  }
  title <- if (!show_title) NULL else if (is.null(title_text)) name else title_text

  r2d3::r2d3(
    data = NULL,
    script = ddplot_script(c("playkit.js", scripts, "flag.js")),
    width = width,
    height = height,
    options = list(
      code = code,
      name = name,
      clicked = clicked,
      flagWidth = play_size(flag_width, "flag_width"),
      wave = play_flag(wave, "wave"),
      waveStrength = flag_number(wave_strength, "wave_strength"),
      waveSpeed = flag_number(wave_speed, "wave_speed"),
      pole = play_flag(pole, "pole"),
      poleColor = pole_color,
      borderColor = border_color,
      borderWidth = flag_number(border_width, "border_width"),
      cornerRadius = flag_number(corner_radius, "corner_radius"),
      shadow = play_flag(shadow, "shadow"),
      titleText = title,
      titleColor = title_color,
      titleFontSize = play_size(title_font_size, "title_font_size"),
      font = font,
      animate = play_flag(animate, "animate"),
      bgcol = bg_col
    )
  )
}
